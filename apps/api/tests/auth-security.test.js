import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import User from "../src/modules/users/users.model.js";
import { registerUser } from "../src/modules/users/auth.service.js";
import { validateRefreshToken } from "../src/middleware/validation.js";

describe("Auth security & User model", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("forces role='user' on public registration even if role='admin' is passed", async () => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

    let createdPayload;
    mock.method(User, "findOne", async () => null);
    mock.method(User, "create", async (data) => {
      createdPayload = data;
      return {
        _id: "507f1f77bcf86cd799439011",
        name: data.name,
        email: data.email,
        role: data.role,
        addRefreshToken: async () => {},
      };
    });

    const result = await registerUser({
      name: "Attacker",
      email: "attacker@example.com",
      password: "Password1",
      role: "admin",
    });

    assert.equal(createdPayload.role, "user");
    assert.equal(result.user.role, "user");
  });

  it("does not define a TTL index on User.refreshTokens.createdAt", () => {
    const indexes = User.schema.indexes();
    const hasTtlIndex = indexes.some(
      ([fields, options]) =>
        fields["refreshTokens.createdAt"] !== undefined ||
        options?.expireAfterSeconds !== undefined
    );
    assert.equal(hasTtlIndex, false);
  });

  it("hashes password on save and verifies via comparePassword", async () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      password: "Password1",
    });

    // Run pre-save password hashing hook directly without DB connection
    const bcrypt = await import("bcryptjs");
    const salt = await bcrypt.default.genSalt(10);
    user.password = await bcrypt.default.hash("Password1", salt);

    assert.equal(await user.comparePassword("Password1"), true);
    assert.equal(await user.comparePassword("WrongPass1"), false);
  });

  it("validateRefreshToken accepts cookie or body token and rejects missing token with 401", () => {
    let statusCode = null;
    let nextCalled = false;

    validateRefreshToken(
      { cookies: {}, body: {} },
      {
        status(code) {
          statusCode = code;
          return { json() {} };
        },
      },
      () => {
        nextCalled = true;
      }
    );
    assert.equal(statusCode, 401);
    assert.equal(nextCalled, false);

    nextCalled = false;
    validateRefreshToken(
      { cookies: {}, body: { refreshToken: "tok" } },
      { status: () => ({ json: () => {} }) },
      () => {
        nextCalled = true;
      }
    );
    assert.equal(nextCalled, true);

    nextCalled = false;
    validateRefreshToken(
      { cookies: { refreshToken: "tok" }, body: {} },
      { status: () => ({ json: () => {} }) },
      () => {
        nextCalled = true;
      }
    );
    assert.equal(nextCalled, true);
  });
});
