import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { loginUser, registerUser } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";

process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-bytes";

const originalMethods = {
  exists: User.exists,
  create: User.create,
  findOne: User.findOne,
  findById: User.findById,
};

afterEach(() => {
  Object.assign(User, originalMethods);
});

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
  };
}

test("registration hashes passwords and never creates public admins", async () => {
  let inserted;
  User.exists = async () => null;
  User.create = async (data) => {
    inserted = data;
    return { ...data, _id: "507f1f77bcf86cd799439011" };
  };

  const res = responseRecorder();
  await registerUser({
    body: {
      fullName: "  Test Customer ",
      email: "  TEST@example.com ",
      password: "Password123",
      accountType: "Customer",
    },
  }, res, assert.fail);

  assert.equal(res.statusCode, 201);
  assert.equal(inserted.fullName, "Test Customer");
  assert.equal(inserted.email, "test@example.com");
  assert.notEqual(inserted.password, "Password123");
  assert.equal(await bcrypt.compare("Password123", inserted.password), true);
  assert.equal("password" in res.body.data.user, false);

  const adminRes = responseRecorder();
  await registerUser({
    body: { fullName: "Admin", email: "admin@example.com", password: "Password123", accountType: "Admin" },
  }, adminRes, assert.fail);
  assert.equal(adminRes.statusCode, 400);
});

test("login signs a 15-minute JWT and uses stored role", async () => {
  const passwordHash = await bcrypt.hash("Password123", 4);
  const user = {
    _id: "507f1f77bcf86cd799439011",
    fullName: "Test Shop",
    email: "shop@example.com",
    password: passwordHash,
    accountType: "Shop Owner",
  };
  User.findOne = () => ({ select: async () => user });

  const res = responseRecorder();
  await loginUser({ body: { email: "SHOP@example.com", password: "Password123", accountType: "Admin" } }, res, assert.fail);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.user.accountType, "Shop Owner");
  const token = jwt.verify(res.body.data.accessToken, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  assert.equal(token.sub, user._id);
  assert.equal(token.accountType, "Shop Owner");
  assert.ok(token.exp - token.iat <= 15 * 60);
  assert.equal("password" in res.body.data.user, false);
});

test("login rejects wrong passwords with 401", async () => {
  const user = {
    _id: "507f1f77bcf86cd799439011",
    password: await bcrypt.hash("Password123", 4),
  };
  User.findOne = () => ({ select: async () => user });

  const res = responseRecorder();
  await loginUser({ body: { email: "user@example.com", password: "WrongPass123" } }, res, assert.fail);
  assert.equal(res.statusCode, 401);
});

test("authentication reloads the authoritative role from MongoDB", async () => {
  const token = jwt.sign(
    { accountType: "Admin" },
    process.env.JWT_SECRET,
    { algorithm: "HS256", subject: "507f1f77bcf86cd799439011", expiresIn: "15m" },
  );
  User.findById = () => ({
    select: async () => ({ _id: "507f1f77bcf86cd799439011", accountType: "Customer" }),
  });
  const req = { get: () => `Bearer ${token}` };
  const res = responseRecorder();
  let nextCalled = false;
  await authenticate(req, res, (error) => {
    if (error) throw error;
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.user.accountType, "Customer");
});

test("authorization rejects unauthenticated and wrong-role requests", () => {
  const res = responseRecorder();
  authorize("Admin")({}, res, assert.fail);
  assert.equal(res.statusCode, 401);

  const denied = responseRecorder();
  authorize("Admin")({ user: { accountType: "Customer" } }, denied, assert.fail);
  assert.equal(denied.statusCode, 403);
});
