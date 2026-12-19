import { describe, it, mock, afterEach, before } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.js";
import User from "../src/modules/users/users.model.js";
import Property from "../src/modules/properties/property.model.js";
import {
  createProperty,
  getAllProperties,
} from "../src/modules/properties/property.service.js";
import {
  validatePropertyQuery,
  validateUserRegistration,
} from "../src/middleware/validation.js";

const runChain = async (middlewares, req) => {
  let status = 200;
  const res = { status: (code) => ((status = code), { json() {} }) };
  for (const mw of middlewares) {
    let nexted = false;
    await mw(req, res, () => (nexted = true));
    if (!nexted) return status;
  }
  return "passed";
};

const chainable = (result) => {
  const q = {
    populate: () => q,
    sort: () => q,
    skip: () => q,
    limit: () => q,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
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
    const token = jwt.sign({ userId }, process.env.JWT_SECRET);

    const srv = app.listen(0);
    try {
      const res = await fetch(
        `http://127.0.0.1:${srv.address().port}/api/properties`,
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
    let usedFilter;
    mock.method(Property, "find", (filter) => {
      usedFilter = filter;
      return chainable([]);
    });
    mock.method(Property, "countDocuments", async () => 0);

    await getAllProperties({ latitude: "25.76", longitude: "-80.19", radius: "5000" });

    const geo = usedFilter["location.coordinates"];
    assert.ok(geo.$geoWithin, "expected $geoWithin");
    assert.equal(geo.$near, undefined);
    assert.deepEqual(geo.$geoWithin.$centerSphere[0], [-80.19, 25.76]);
  });

  it("accepts sorting by name", async () => {
    const result = await runChain(validatePropertyQuery, {
      query: { sortBy: "name", sortOrder: "asc" },
    });
    assert.equal(result, "passed");
  });

  it("accepts accented, hyphenated and apostrophe names on sign-up", async () => {
    for (const name of ["José O'Brien", "Anne-Marie", "Zoë St. James"]) {
      const result = await runChain(validateUserRegistration, {
        body: { name, email: "jose@example.studio", password: "Password1" },
      });
      assert.equal(result, "passed", name);
    }
    const bad = await runChain(validateUserRegistration, {
      body: { name: "<script>", email: "x@example.com", password: "Password1" },
    });
    assert.equal(bad, 400);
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
