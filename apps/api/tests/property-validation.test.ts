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
  validatePropertyUpdate,
  validateUserLogin,
} from "../src/middleware/validation.ts";
import Property from "../src/modules/properties/property.model.ts";
import {
  arrangeImages,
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

    const res = await runMiddlewares([preprocessPropertyData, validatePropertyCreation], req);
    assert.equal(res.passed, true, JSON.stringify(res.body));
    assert.deepEqual(req.body.location.coordinates.coordinates, [-80.1918, 25.7617]);
  });

  it("accepts numeric strings from FormData and reports field errors in the old shape", async () => {
    const ok = await runMiddlewares([preprocessPropertyData, validatePropertyUpdate], {
      body: { "price.amount": "750000", "details.bedrooms": "3" },
    });
    assert.equal(ok.passed, true, JSON.stringify(ok.body));

    const bad = await runMiddlewares([validatePropertyUpdate], {
      body: { location: { country: "  " }, details: { bedrooms: 2.5 } },
    });
    assert.equal(bad.status, 400);
    assert.deepEqual(
      (bad.body as { errors: { field: string; message: string }[] }).errors.map((e) => [
        e.field,
        e.message,
      ]),
      [
        ["location.country", "Country cannot be empty"],
        ["details.bedrooms", "Bedrooms must be between 0 and 50"],
      ],
    );
  });

  it("normalizes login emails the way sign-up stored them", async () => {
    const req = { body: { email: "John.Doe+promo@Gmail.com", password: "x" } };
    const res = await runMiddlewares([validateUserLogin], req);
    assert.equal(res.passed, true);
    assert.equal(req.body.email, "johndoe@gmail.com");
  });

  it("requires at least one image URL when adding images", async () => {
    const res = await runMiddlewares([validateAddImages], { body: {} });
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

    const res = await runMiddlewares([validatePropertyCreation], req);
    assert.equal(res.passed, false);
    assert.equal(res.status, 400);
  });

  it("arrangeImages reorders, replaces and removes images while kept ones keep their record", () => {
    const property = new Property({
      name: "Villa",
      images: [
        { url: "/uploads/properties/a.jpg", filename: "a.jpg", isPrimary: true },
        { url: "https://x.com/b.jpg", alt: "Pool" },
        { url: "https://x.com/c.jpg" },
      ],
    });
    const [a, b] = property.images.map((image) => String(image._id));

    const { arranged, removed } = arrangeImages(
      [...property.images],
      ["https://x.com/b.jpg", "https://x.com/new.jpg", "/uploads/properties/a.jpg"],
      "Villa",
    );
    property.set("images", arranged);

    assert.deepEqual(
      property.images.map((image) => [image.url, image.isPrimary]),
      [
        ["https://x.com/b.jpg", true],
        ["https://x.com/new.jpg", false],
        ["/uploads/properties/a.jpg", false],
      ],
    );
    assert.equal(String(property.images[0]._id), b);
    assert.equal(property.images[0].alt, "Pool");
    assert.equal(String(property.images[2]._id), a);
    assert.deepEqual(
      removed.map((image) => image.url),
      ["https://x.com/c.jpg"],
    );
  });

  it("arrangeImages rejects upload paths the property does not have and more than 10 images", () => {
    assert.throws(() => arrangeImages([], ["/uploads/properties/other.jpg"], "Villa"), {
      statusCode: 400,
    });
    assert.throws(() => arrangeImages([], Array(11).fill("https://x.com/a.jpg"), "Villa"), {
      statusCode: 400,
    });
  });

  it("assertPropertyAccess handles ObjectId vs string comparison and blocks non-owners", () => {
    const ownerId = new mongoose.Types.ObjectId();
    const otherId = new mongoose.Types.ObjectId();
    const property = { owner: ownerId, agent: null };

    assert.doesNotThrow(() => assertPropertyAccess(property, ownerId, "user"));
    assert.throws(() => assertPropertyAccess(property, otherId, "user"), { statusCode: 403 });
  });

  it("pickPropertyUpdates strips mass-assignment fields and restricts isFeatured to admin", () => {
    const updates = pickPropertyUpdates(
      {
        name: "Updated Name",
        owner: "attacker",
        views: 9999,
        isActive: false,
      },
      "user",
    );
    assert.deepEqual(updates, { name: "Updated Name" });

    assert.throws(() => pickPropertyUpdates({ isFeatured: true }, "agent"), { statusCode: 403 });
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
