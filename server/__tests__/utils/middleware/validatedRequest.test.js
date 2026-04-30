/* eslint-env jest */
jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: {
    isMultiUserMode: jest.fn(),
  },
}));

jest.mock("../../../models/user", () => ({
  User: {
    get: jest.fn(),
  },
}));

jest.mock("../../../utils/EncryptionManager", () => ({
  EncryptionManager: jest.fn().mockImplementation(() => ({
    decrypt: jest.fn((value) => value),
  })),
}));

const { SystemSettings } = require("../../../models/systemSettings");
const { User } = require("../../../models/user");
const { makeJWT } = require("../../../utils/http");
const {
  validatedRequest,
} = require("../../../utils/middleware/validatedRequest");

function mockRequest(token = null) {
  return {
    header: jest.fn((name) =>
      name === "Authorization" && token ? `Bearer ${token}` : null
    ),
  };
}

function mockResponse() {
  return {
    locals: {},
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe("validatedRequest", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "test-jwt-secret";
    process.env.JWT_EXPIRY = "30d";
    process.env.AUTH_TOKEN = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
  });

  test("should reject a request without an auth token in single-user mode", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const response = mockResponse();
    const next = jest.fn();

    await validatedRequest(mockRequest(), response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: "No auth token found.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("should allow a valid single-user token", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const token = await makeJWT({ p: process.env.AUTH_TOKEN });
    const response = mockResponse();
    const next = jest.fn();

    await validatedRequest(mockRequest(token), response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });

  test("should reject an expired single-user token", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const expiredAt = Math.floor(Date.now() / 1000) - 1;
    const token = await makeJWT({ p: process.env.AUTH_TOKEN }, expiredAt);
    const response = mockResponse();
    const next = jest.fn();

    await validatedRequest(mockRequest(token), response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: "Token expired or failed validation.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("should allow a valid multi-user token and attach the user", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    const user = { id: 12, username: "alice", suspended: false };
    User.get.mockResolvedValue(user);
    const token = await makeJWT({ id: user.id, username: user.username });
    const response = mockResponse();
    const next = jest.fn();

    await validatedRequest(mockRequest(token), response, next);

    expect(User.get).toHaveBeenCalledWith({ id: user.id });
    expect(response.locals.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test("should reject an invalid multi-user token", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    const response = mockResponse();
    const next = jest.fn();

    await validatedRequest(mockRequest("not-a-valid-token"), response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: "Invalid auth token.",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
