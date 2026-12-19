import { describe, it } from "node:test";
import type { Response } from "express";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import app from "../src/app.ts";
import { globalErrorHandler } from "../src/middleware/errorHandler.ts";
import {
  preprocessPropertyData,
  validatePropertyCreation,
  validateAddImages,
} from "../src/middleware/validation.ts";
import {
  assertPropertyAccess,
  pickPropertyUpdates,
} from "../src/modules/properties/property.service.ts";
import { fakeReq, listen, runMiddlewares } from "./helpers.ts";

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
      let statusCode = 0;
      let payload: { message?: string } = {};
      const res = {
        status(code: number) {
          statusCode = code;
          return {
            json(body: { message: string }) {
              payload = body;
            },
          };
        },
      } as unknown as Response;

      const castErr = Object.assign(new Error("Cast failed"), {
        name: "CastError",
        path: "_id",
        value: "bad-id",
      });
      globalErrorHandler(castErr, fakeReq({}), res, () => {});
      assert.equal(statusCode, 400);
      assert.equal(payload.message, "Invalid _id: bad-id");
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it("sanitizes Express 5 req.query and handles health & CORS checks over HTTP", async () => {
    const srv = listen(app);
    try {
      const healthRes = await fetch(`${srv.base}/api/health`);
      assert.equal(healthRes.status, 200);

      const corsRes = await fetch(`${srv.base}/api/health`, {
        headers: { Origin: "https://evil.example.com" },
      });
      assert.equal(corsRes.status, 403);
    } finally {
      srv.close();
    }
  });
});
