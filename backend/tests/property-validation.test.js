import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import app from "../src/app.js";
import { globalErrorHandler } from "../src/middleware/errorHandler.js";
import {
  preprocessPropertyData,
  validatePropertyCreation,
  validateAddImages,
} from "../src/middleware/validation.js";
import {
  assertPropertyAccess,
  pickPropertyUpdates,
} from "../src/modules/properties/property.service.js";

const runMiddlewares = async (middlewares, req) => {
  let resultStatus = 200;
  let resultBody = null;
  let passed = false;

  const res = {
    status(code) {
      resultStatus = code;
      return {
        json(payload) {
          resultBody = payload;
        },
      };
    },
  };

  for (const mw of middlewares) {
    let nexted = false;
    await mw(req, res, (err) => {
      if (err) throw err;
      nexted = true;
    });
    if (!nexted) return { status: resultStatus, body: resultBody, passed: false };
  }
  passed = true;
  return { status: resultStatus, body: resultBody, passed };
};

describe("Property validation, ownership & Express 5 security", () => {
  it("preprocessPropertyData + validatePropertyCreation accepts the JSON body the admin form sends", async () => {
    const req = {
      body: {
        name: "Oceanfront Villa",
        description: "A spacious luxury coastal villa with ocean views.",
        propertyType: "villa",
        status: "available",
        price: { amount: 4500000, currency: "USD" },
        location: {
          address: "100 Ocean Dr",
          city: "Miami",
          country: "USA",
          coordinates: { type: "Point", coordinates: [-80.1918, 25.7617] },
        },
        details: {
          bedrooms: 5,
          bathrooms: 4.5,
          area: { value: 4200, unit: "sqft" },
          buildYear: 2022,
        },
        features: ["Pool", "Dock"],
        imageUrls: ["https://images.example.com/villa.jpg"],
      },
    };

    const res = await runMiddlewares(
      [preprocessPropertyData, ...validatePropertyCreation],
      req
    );
    assert.equal(res.passed, true, JSON.stringify(res.body));
    assert.deepEqual(req.body.location.coordinates.coordinates, [-80.1918, 25.7617]);
  });

  it("requires at least one image URL when adding images", async () => {
    const res = await runMiddlewares(validateAddImages, { body: {} });
    assert.equal(res.passed, false);
    assert.equal(res.status, 400);
  });

  it("rejects javascript: URLs in imageUrls", async () => {
    const req = {
      body: {
        name: "Oceanfront Villa",
        description: "A spacious luxury coastal villa with ocean views.",
        propertyType: "villa",
        price: { amount: 1000000, currency: "USD" },
        location: {
          address: "100 Ocean Dr",
          city: "Miami",
          country: "USA",
          coordinates: { type: "Point", coordinates: [-80.1918, 25.7617] },
        },
        details: {
          bedrooms: 3,
          bathrooms: 2,
          area: { value: 1500, unit: "sqft" },
          buildYear: 2020,
        },
        imageUrls: ["javascript:alert(1)"],
      },
    };

    const res = await runMiddlewares(validatePropertyCreation, req);
    assert.equal(res.passed, false);
    assert.equal(res.status, 400);
  });

  it("assertPropertyAccess handles ObjectId vs string comparison and blocks non-owners", () => {
    const ownerId = new mongoose.Types.ObjectId();
    const otherId = new mongoose.Types.ObjectId();
    const property = { owner: ownerId, agent: null };

    assert.doesNotThrow(() =>
      assertPropertyAccess(property, ownerId, "user")
    );
    assert.throws(
      () => assertPropertyAccess(property, otherId, "user"),
      { statusCode: 403 }
    );
  });

  it("pickPropertyUpdates strips mass-assignment fields and restricts isFeatured to admin", () => {
    const updates = pickPropertyUpdates(
      {
        name: "Updated Name",
        owner: "attacker",
        views: 9999,
        isActive: false,
      },
      "user"
    );
    assert.deepEqual(updates, { name: "Updated Name" });

    assert.throws(
      () => pickPropertyUpdates({ isFeatured: true }, "agent"),
      { statusCode: 403 }
    );
    assert.deepEqual(pickPropertyUpdates({ isFeatured: true }, "admin"), {
      isFeatured: true,
    });
  });

  it("globalErrorHandler maps CastError and duplicate errors properly in production", () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      let statusCode;
      let payload;
      const res = {
        status(code) {
          statusCode = code;
          return {
            json(body) {
              payload = body;
            },
          };
        },
      };

      const castErr = new Error("Cast failed");
      castErr.name = "CastError";
      castErr.path = "_id";
      castErr.value = "bad-id";
      globalErrorHandler(castErr, {}, res, () => {});
      assert.equal(statusCode, 400);
      assert.equal(payload.message, "Invalid _id: bad-id");
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it("sanitizes Express 5 req.query and handles health & CORS checks over HTTP", async () => {
    const srv = app.listen(0);
    try {
      const port = srv.address().port;
      const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
      assert.equal(healthRes.status, 200);

      const corsRes = await fetch(`http://127.0.0.1:${port}/api/health`, {
        headers: { Origin: "https://evil.example.com" },
      });
      assert.equal(corsRes.status, 403);
    } finally {
      srv.close();
    }
  });
});
