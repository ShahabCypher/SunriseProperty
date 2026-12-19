import { describe, it, mock, afterEach, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.js";
import User from "../src/modules/users/users.model.js";
import Inquiry from "../src/modules/inquiries/inquiry.model.js";

const validInquiry = {
  name: "José O'Brien",
  email: "jose@example.com",
  phone: "+1 (305) 555-0123",
  subject: "Viewing request",
  message: "I'd like to see the Brickell penthouse next week.",
};

describe("Inquiries API", () => {
  let srv;
  let base;

  before(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
    srv = app.listen(0);
    base = `http://127.0.0.1:${srv.address().port}/api/inquiries`;
  });

  after(() => srv.close());
  afterEach(() => mock.restoreAll());

  const post = (body) =>
    fetch(base, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("stores a valid contact message and keeps only known fields", async () => {
    let saved;
    mock.method(Inquiry, "create", async (data) => (saved = data));

    const res = await post({ ...validInquiry, status: "handled", role: "admin" });
    assert.equal(res.status, 201);
    assert.equal(saved.email, "jose@example.com");
    assert.equal(saved.status, undefined);
    assert.equal(saved.role, undefined);
  });

  it("rejects a bad email and a too-short message", async () => {
    const res = await post({ ...validInquiry, email: "nope", message: "hi" });
    assert.equal(res.status, 400);
    const body = await res.json();
    const fields = body.errors.map((e) => e.field);
    assert.ok(fields.includes("email"));
    assert.ok(fields.includes("message"));
  });

  it("keeps the inbox staff-only", async () => {
    assert.equal((await fetch(base)).status, 401);

    const userId = new mongoose.Types.ObjectId();
    mock.method(User, "findById", async () => ({
      _id: userId,
      role: "user",
      isActive: true,
    }));
    const token = jwt.sign({ userId }, process.env.JWT_SECRET);
    const res = await fetch(base, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 403);
  });

  it("rate limits repeated submissions", async () => {
    mock.method(Inquiry, "create", async (data) => data);
    let last;
    for (let i = 0; i < 6; i++) last = await post(validInquiry);
    assert.equal(last.status, 429);
  });
});
