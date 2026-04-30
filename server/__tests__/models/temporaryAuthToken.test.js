/* eslint-env jest */
const mockPrisma = {
  temporary_auth_tokens: {
    create: jest.fn(),
    findUnique: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.mock("../../utils/prisma", () => mockPrisma);
jest.mock("../../models/user", () => ({
  User: {
    get: jest.fn(),
  },
}));

const { decodeJWT } = require("../../utils/http");
const { TemporaryAuthToken } = require("../../models/temporaryAuthToken");

describe("TemporaryAuthToken.validate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test-jwt-secret";
    process.env.JWT_EXPIRY = "30d";
  });

  test("should exchange a valid temporary token for a session token", async () => {
    mockPrisma.temporary_auth_tokens.findUnique.mockResolvedValue({
      id: 1,
      token: "allm-tat-valid",
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: 42,
        username: "alice",
        suspended: false,
      },
    });
    mockPrisma.temporary_auth_tokens.delete.mockResolvedValue({});

    const result = await TemporaryAuthToken.validate("allm-tat-valid");
    const payload = await decodeJWT(result.sessionToken);

    expect(result.error).toBeNull();
    expect(payload).toEqual(
      expect.objectContaining({ id: 42, username: "alice" })
    );
    expect(mockPrisma.temporary_auth_tokens.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  test("should reject an expired temporary token", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.temporary_auth_tokens.findUnique.mockResolvedValue({
      id: 2,
      token: "allm-tat-expired",
      expiresAt: new Date(Date.now() - 60_000),
      user: {
        id: 42,
        username: "alice",
        suspended: false,
      },
    });
    mockPrisma.temporary_auth_tokens.delete.mockResolvedValue({});

    const result = await TemporaryAuthToken.validate("allm-tat-expired");

    expect(result.sessionToken).toBeNull();
    expect(result.error).toBe("Token expired.");
    expect(mockPrisma.temporary_auth_tokens.delete).toHaveBeenCalledWith({
      where: { id: 2 },
    });
    console.error.mockRestore();
  });
});
