import { describe, it, mock, afterEach, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.ts";
import User from "../src/modules/users/users.model.ts";
import Inquiry from "../src/modules/inquiries/inquiry.model.ts";
import { listen } from "./helpers.ts";

const validInquiry = {
  name: "José O'Brien",
  email: "jose@example.com",
  phone: "+1 (305) 555-0123",
  subject: "Viewing request",
  message: "I'd like to see the Brickell penthouse next week.",
};

describe("Inquiries API", () => {
  let srv: ReturnType<typeof listen>;
  let base: string;

  before(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
    srv = listen(app);
    base = `${srv.base}/api/inquiries`;
  });

  after(() => srv.close());
  afterEach(() => mock.restoreAll());

  const post = (body: object) =>
    fetch(base, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("stores a valid contact message and keeps only known fields", async () => {
    let saved: Record<string, unknown> = {};
    mock.method(Inquiry, "create", async (data: Record<string, unknown>) => (saved = data));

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
    const fields = body.errors.map((e: { field: string }) => e.field);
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
    const token = jwt.sign({ userId }, process.env.JWT_SECRET!);
    const res = await fetch(base, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 403);
  });

  it("searches the inbox by every typed word and rejects an endless search", async () => {
    const userId = new mongoose.Types.ObjectId();
    mock.method(User, "findById", async () => ({ _id: userId, role: "agent", isActive: true }));
    type Filter = { status?: string; $and?: { $or: Record<string, RegExp>[] }[] };
    let used: Filter = {};
    const query = { populate: () => query, sort: () => query, skip: () => query, limit: () => [] };
    mock.method(Inquiry, "find", (filter: Filter) => {
      used = filter;
      return query;
    });
    mock.method(Inquiry, "countDocuments", async () => 0);
    const headers = {
      Authorization: `Bearer ${jwt.sign({ userId }, process.env.JWT_SECRET!)}`,
    };

    const search = encodeURIComponent("  stone +1 (305)  ");
    const res = await fetch(`${base}?status=new&search=${search}`, { headers });
    assert.equal(res.status, 200);
    assert.equal(used.status, "new");
    assert.equal(used.$and?.length, 3);
    // Typed symbols are plain text, not regex syntax
    assert.ok(used.$and?.[2].$or.some(({ phone }) => phone?.test("+1 (305) 555-0123")));

    const tooLong = await fetch(`${base}?search=${"a".repeat(101)}`, { headers });
    assert.equal(tooLong.status, 400);
  });

  it("rate limits repeated submissions", async () => {
    mock.method(Inquiry, "create", async (data: unknown) => data);
    let lastStatus = 0;
    for (let i = 0; i < 6; i++) lastStatus = (await post(validInquiry)).status;
    assert.equal(lastStatus, 429);
  });
});
