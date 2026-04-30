/* eslint-env jest */

describe("PushNotifications lazy loading", () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.NODE_ENV = "development";
  });

  test("should not load web-push when the module is imported", () => {
    jest.doMock("web-push", () => {
      throw new Error("web-push loaded eagerly");
    });
    jest.doMock("../../../models/user", () => ({
      User: {
        _where: jest.fn(),
        _update: jest.fn(),
      },
    }));
    jest.doMock("../../../models/systemSettings", () => ({
      SystemSettings: {
        isMultiUserMode: jest.fn(),
      },
    }));

    expect(() => require("../../../utils/PushNotifications")).not.toThrow();
  });

  test("should skip boot setup without existing VAPID keys", async () => {
    jest.doMock("web-push", () => {
      throw new Error("web-push loaded eagerly");
    });
    jest.doMock("fs", () => ({
      existsSync: jest.fn(() => false),
      mkdirSync: jest.fn(),
      writeFileSync: jest.fn(),
      readFileSync: jest.fn(),
    }));
    jest.doMock("../../../models/user", () => ({
      User: {
        _where: jest.fn(),
        _update: jest.fn(),
      },
    }));
    jest.doMock("../../../models/systemSettings", () => ({
      SystemSettings: {
        isMultiUserMode: jest.fn(),
      },
    }));

    const { PushNotifications } = require("../../../utils/PushNotifications");
    await expect(
      PushNotifications.setupPushNotificationService()
    ).resolves.toBeUndefined();
  });
});
