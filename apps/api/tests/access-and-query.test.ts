import { describe, it, mock, afterEach, before } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.ts";
import User from "../src/modules/users/users.model.ts";
import Property from "../src/modules/properties/property.model.ts";
import {
  createProperty,
  getAllProperties,
  getPropertyById,
} from "../src/modules/properties/property.service.ts";
import { validatePropertyQuery, validateUserRegistration } from "../src/middleware/validation.ts";
import { listen, runMiddlewares } from "./helpers.ts";

// Stands in for a mongoose query: chainable, then awaitable
const chainable = (result: unknown) => {
  const q = {
    populate: () => q,
    sort: () => q,
    skip: () => q,
    limit: () => q,
    then: (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return q;
};

type Filter = Record<string, unknown> & { $and?: { $or: Record<string, unknown>[] }[] };

// Runs a list query against a stubbed model and returns the filter it would send to MongoDB
const filterFor = async (query: Parameters<typeof getAllProperties>[0]) => {
  let used: Filter = {};
  mock.method(Property, "find", (filter: Filter) => {
    used = filter;
    return chainable([]);
  });
  mock.method(Property, "countDocuments", async () => 1);
  await getAllProperties(query);
  return used;
};

describe("Access control & query fixes", () => {
  before(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
  });

  afterEach(() => mock.restoreAll());

  it("blocks plain users from creating listings", async () => {
    const userId = new mongoose.Types.ObjectId();
    mock.method(User, "findById", async () => ({
      _id: userId,
      role: "user",
      isActive: true,
    }));
    const token = jwt.sign({ userId }, process.env.JWT_SECRET!);

    const srv = listen(app);
    try {
      const res = await fetch(`${srv.base}/api/properties`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Sneaky listing" }),
      });
      assert.equal(res.status, 403);
    } finally {
      srv.close();
    }
  });

  it("does not let agents create featured listings", async () => {
    await assert.rejects(
      createProperty({ name: "Villa", isFeatured: true }, new mongoose.Types.ObjectId(), "agent"),
      { statusCode: 403 },
    );
  });

  it("uses a count-safe geo filter for lat/lng searches", async () => {
    type GeoFilter = {
      "location.coordinates"?: {
        $geoWithin?: { $centerSphere: [number[], number] };
        $near?: unknown;
      };
    };
    let usedFilter: GeoFilter = {};
    mock.method(Property, "find", (filter: GeoFilter) => {
      usedFilter = filter;
      return chainable([]);
    });
    mock.method(Property, "countDocuments", async () => 0);

    await getAllProperties({ latitude: "25.76", longitude: "-80.19", radius: "5000" });

    const geo = usedFilter["location.coordinates"];
    assert.ok(geo?.$geoWithin, "expected $geoWithin");
    assert.equal(geo.$near, undefined);
    assert.deepEqual(geo.$geoWithin.$centerSphere[0], [-80.19, 25.76]);
  });

  it("matches every search word against part of a field", async () => {
    const { $and = [] } = await filterFor({ search: "villas in Mali (new" });

    // "in" is filler, "villas" also finds "villa", and typed symbols are not regex syntax
    const patterns = $and.map(({ $or }) => $or[0].name as RegExp);
    assert.deepEqual(
      patterns.map((pattern) => pattern.source),
      ["villa", "Mali", "\\(new"],
    );
    assert.ok($and[1].$or.some((field) => (field["location.city"] as RegExp)?.test("Malibu")));
  });

  it("looks in descriptions only when nothing else matches", async () => {
    const searched: string[][] = [];
    let found = 0;
    mock.method(Property, "find", ({ $and = [] }: Filter) => {
      searched.push($and[0].$or.flatMap(Object.keys));
      return chainable([]);
    });
    mock.method(Property, "countDocuments", async () => found);

    await getAllProperties({ search: "rooftop" });
    assert.deepEqual(
      searched.map((fields) => fields.includes("description")),
      [false, true],
    );

    found = 1;
    await getAllProperties({ search: "Malibu" });
    assert.equal(searched.length, 3);
  });

  it("counts nearby towns as part of a known city, and only the name for others", async () => {
    const known = await filterFor({ city: "Los Angeles" });
    assert.ok(
      (known.$and?.[0].$or[1]["location.coordinates"] as { $geoWithin: unknown }).$geoWithin,
    );

    const other = await filterFor({ city: "Malibu" });
    assert.deepEqual(other.$and, [{ "location.city": /Malibu/i }]);
  });

  it("treats bedrooms as a minimum", async () => {
    const filter = await filterFor({ bedrooms: "3" });
    assert.deepEqual(filter["details.bedrooms"], { $gte: 3 });
  });

  it("keeps drafts away from visitors but not from staff", async () => {
    const draft = { _id: new mongoose.Types.ObjectId(), status: "off-market" };
    mock.method(Property, "findOne", () => chainable(draft));
    await assert.rejects(getPropertyById(draft._id, { hideDrafts: true }), { statusCode: 404 });
    assert.equal(await getPropertyById(draft._id), draft);

    let role = "user";
    mock.method(User, "findById", async () => ({ _id: draft._id, role, isActive: true }));
    mock.method(Property, "find", () => chainable([]));
    mock.method(Property, "countDocuments", async () => 0);
    const headers = {
      Authorization: `Bearer ${jwt.sign({ userId: draft._id }, process.env.JWT_SECRET!)}`,
    };
    const expired = {
      Authorization: `Bearer ${jwt.sign({ userId: draft._id }, process.env.JWT_SECRET!, { expiresIn: -1 })}`,
    };

    const srv = listen(app);
    const status = async (path: string, init?: RequestInit) =>
      (await fetch(`${srv.base}/api/properties${path}`, init)).status;
    try {
      assert.equal(await status(""), 200);
      for (const path of ["?status=all", "?status=off-market", "/status/off-market"]) {
        assert.equal(await status(path), 401, path);
        assert.equal(await status(path, { headers }), 403, path);
      }
      // An expired staff session has to refresh, not get a list with the drafts missing
      assert.equal(await status("?status=all", { headers: expired }), 401);
      assert.equal(await status(`/${draft._id}`, { headers: expired }), 401);
      role = "agent";
      assert.equal(await status("?status=all", { headers }), 200);
    } finally {
      srv.close();
    }
  });

  it("accepts sorting by name", async () => {
    const result = await runMiddlewares([validatePropertyQuery], {
      query: { sortBy: "name", sortOrder: "asc" },
    });
    assert.equal(result.passed, true);
  });

  it("accepts accented, hyphenated and apostrophe names on sign-up", async () => {
    for (const name of ["José O'Brien", "Anne-Marie", "Zoë St. James"]) {
      const result = await runMiddlewares([validateUserRegistration], {
        body: { name, email: "jose@example.studio", password: "Password1" },
      });
      assert.equal(result.passed, true, name);
    }
    const bad = await runMiddlewares([validateUserRegistration], {
      body: { name: "<script>", email: "x@example.com", password: "Password1" },
    });
    assert.equal(bad.status, 400);
  });

  it("accepts long TLD emails in the user model", () => {
    const user = new User({
      name: "Test",
      email: "someone@studio.design",
      password: "Password1",
    });
    assert.equal(user.validateSync()?.errors?.email, undefined);
  });
});
