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
