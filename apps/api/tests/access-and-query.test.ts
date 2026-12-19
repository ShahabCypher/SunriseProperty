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
} from "../src/modules/properties/property.service.ts";
import {
  validatePropertyQuery,
  validateUserRegistration,
} from "../src/middleware/validation.ts";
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
      const res = await fetch(
        `${srv.base}/api/properties`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: "Sneaky listing" }),
        }
      );
      assert.equal(res.status, 403);
    } finally {
      srv.close();
    }
  });

  it("does not let agents create featured listings", async () => {
    await assert.rejects(
      createProperty(
        { name: "Villa", isFeatured: true },
        new mongoose.Types.ObjectId(),
        "agent"
      ),
      { statusCode: 403 }
    );
  });

  it("uses a count-safe geo filter for lat/lng searches", async () => {
    type GeoFilter = {
      "location.coordinates"?: { $geoWithin?: { $centerSphere: [number[], number] }; $near?: unknown };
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
