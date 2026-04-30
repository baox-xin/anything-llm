/* eslint-env jest */
jest.mock("../../../models/user", () => ({
  User: {
    get: jest.fn(),
  },
}));

const { makeJWT, decodeJWT } = require("../../../utils/http");

describe("JWT helpers", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-jwt-secret";
    process.env.JWT_EXPIRY = "30d";
  });

  test("should round-trip a valid multi-user session payload", async () => {
    const token = await makeJWT({ id: 7, username: "alice" });
    const payload = await decodeJWT(token);

    expect(payload).toEqual(
      expect.objectContaining({ id: 7, username: "alice" })
    );
    expect(payload.iat).toEqual(expect.any(Number));
    expect(payload.exp).toEqual(expect.any(Number));
  });

  test("should reject an expired token", async () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 1;
    const token = await makeJWT({ id: 7, username: "alice" }, expiredAt);
    const payload = await decodeJWT(token);

    expect(payload).toEqual({ p: null, id: null, username: null });
  });

  test("should reject an invalid token", async () => {
    const payload = await decodeJWT("not-a-valid-token");

    expect(payload).toEqual({ p: null, id: null, username: null });
  });
});
