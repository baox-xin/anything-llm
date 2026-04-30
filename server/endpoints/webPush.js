const { reqBody } = require("../utils/http");
const { validatedRequest } = require("../utils/middleware/validatedRequest");
const { pushNotificationService } = require("../utils/PushNotifications");

function webPushEndpoints(app) {
  if (!app) return;

  app.post(
    "/web-push/subscribe",
    [validatedRequest],
    async (request, response) => {
      try {
        const subscription = reqBody(request);
        await pushNotificationService.registerSubscription(
          response.locals.user,
          subscription
        );
        response.status(201).json({});
      } catch (error) {
        response.status(503).json({ error: error.message });
      }
    }
  );

  app.get(
    "/web-push/pubkey",
    [validatedRequest],
    async (_request, response) => {
      const publicKey =
        await pushNotificationService.getOrCreatePublicVapidKey();
      if (!publicKey) {
        response
          .status(503)
          .json({ publicKey: null, error: "Web push is unavailable." });
        return;
      }
      response.status(200).json({ publicKey });
    }
  );
}

module.exports = { webPushEndpoints };
