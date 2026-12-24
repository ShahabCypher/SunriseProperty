import { test } from "node:test";
import assert from "node:assert/strict";
import { propertyCreateSchema } from "@sunrise/shared";
import { formPath, invalidFields, toFormValues, toPayload, withCommas } from "./property-form.ts";

const filled = () => ({
  ...toFormValues(),
  name: "Ocean Villa",
  description: "A villa right on the beach.",
  price: { amount: "2,500,000", currency: "USD" as const },
  location: {
    address: "1 Beach Rd",
    city: "Miami",
    country: "USA",
    latitude: "25.76",
    longitude: "-80.19",
  },
  details: {
    bedrooms: "",
    bathrooms: "2.5",
    area: { value: "300", unit: "sqm" as const },
    buildYear: "2021",
  },
  features: [{ value: " Pool " }, { value: "" }],
});

test("a filled form becomes a payload the API schema accepts", () => {
  const payload = toPayload(filled(), false);
  assert.deepEqual(payload.location.coordinates.coordinates, [-80.19, 25.76]);
  assert.equal(payload.price.amount, 2500000);
  assert.equal(payload.details.bedrooms, 0);
  assert.deepEqual(payload.features, ["Pool"]);
  assert.equal("isFeatured" in payload, false);
  assert.equal(propertyCreateSchema.safeParse(payload).success, true);
});

test("schema issues land on the form fields that caused them", () => {
  const values = {
    ...filled(),
    location: { ...filled().location, latitude: "" },
    details: { ...filled().details, buildYear: "" },
  };
  const result = propertyCreateSchema.safeParse(toPayload(values, true));
  assert.equal(result.success, false);
  const paths = result.error!.issues.map((issue) => formPath(issue.path));
  assert.deepEqual(paths, ["location.latitude", "details.buildYear"]);
  assert.equal(formPath(["features", 2]), "features.2.value");

  const badImage = { ...filled(), imageUrls: [{ url: "https://x.com/a.jpg" }, { url: "nope" }] };
  const images = propertyCreateSchema.safeParse(toPayload(badImage, true));
  assert.deepEqual(
    images.error!.issues.map((issue) => formPath(issue.path)),
    ["imageUrls.1.url"],
  );
  assert.equal(formPath(["location", "coordinates", "coordinates", 0]), "location.longitude");
});

test("prices read with commas, and typos are left alone to be flagged", () => {
  assert.equal(withCommas("2500000"), "2,500,000");
  assert.equal(withCommas("2,500,000.5"), "2,500,000.5");
  assert.equal(withCommas(""), "");
  assert.equal(withCommas("2.5M"), "2.5M");
});

test("the save bar lists each invalid field in page order", () => {
  const issue = { type: "x", message: "Required" };
  assert.deepEqual(
    invalidFields({
      imageUrls: [undefined, { url: issue }],
      details: { buildYear: issue, area: { value: issue } },
      name: issue,
    }),
    [
      { path: "name", label: "Property name" },
      { path: "details.area.value", label: "Area" },
      { path: "details.buildYear", label: "Build year" },
      { path: "imageUrls.1.url", label: "Image 2" },
    ],
  );
});

test("an existing property round-trips through the form unchanged", () => {
  const property = {
    name: "Loft",
    description: "Downtown loft with a view.",
    propertyType: "apartment",
    status: "sold",
    price: { amount: 900000, currency: "EUR" },
    location: {
      address: "2 Main St",
      city: "Dubai",
      country: "UAE",
      coordinates: { type: "Point", coordinates: [55.27, 25.2] },
    },
    details: { bedrooms: 2, bathrooms: 1, area: { value: 120, unit: "sqm" }, buildYear: 2015 },
    features: ["Gym"],
    images: [
      { _id: "1", url: "/uploads/properties/old.jpg", isPrimary: false },
      { _id: "2", url: "https://x.com/cover.jpg", isPrimary: true },
      { _id: "3", url: "https://x.com/last.jpg", isPrimary: false },
    ],
    isFeatured: true,
  } as unknown as Parameters<typeof toFormValues>[0];
  const payload = toPayload(toFormValues(property), true);
  assert.equal(propertyCreateSchema.safeParse(payload).success, true);
  assert.deepEqual(payload, {
    name: "Loft",
    description: "Downtown loft with a view.",
    propertyType: "apartment",
    status: "sold",
    price: { amount: 900000, currency: "EUR" },
    location: {
      address: "2 Main St",
      city: "Dubai",
      country: "UAE",
      coordinates: { type: "Point", coordinates: [55.27, 25.2] },
    },
    details: { bedrooms: 2, bathrooms: 1, area: { value: 120, unit: "sqm" }, buildYear: 2015 },
    features: ["Gym"],
    isFeatured: true,
    imageUrls: ["https://x.com/cover.jpg", "/uploads/properties/old.jpg", "https://x.com/last.jpg"],
  });
});
