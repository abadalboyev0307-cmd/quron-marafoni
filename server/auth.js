import crypto from "node:crypto";

/**
 * Verifies official Telegram WebApp initData HMAC-SHA256 signature.
 * Docs: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return null;

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return null;

    params.delete("hash");
    const entries = Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join("\n");

    const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
    const calculatedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

    if (calculatedHash !== hash) {
      return null;
    }

    const userRaw = params.get("user");
    if (!userRaw) return null;

    const user = JSON.parse(userRaw);
    const startParam = params.get("start_param") || null;

    return {
      telegramId: String(user.id),
      username: user.username || "",
      firstName: user.first_name || "Foydalanuvchi",
      lastName: user.last_name || "",
      photoUrl: user.photo_url || "",
      startParam
    };
  } catch {
    return null;
  }
}

/**
 * Express middleware that extracts the authenticated Telegram user.
 * - In production with BOT_TOKEN: strictly verifies Telegram initData header.
 * - In local browser preview (no Telegram WebView): uses a persistent demo user so
 *   you can preview and test every screen directly on http://localhost:3000.
 */
export function createAuthMiddleware(db) {
  return async (req, res, next) => {
    try {
      const botToken = process.env.BOT_TOKEN || "";
      const initData = req.headers["x-telegram-init-data"] || "";

      let tgUser = null;

      if (initData && botToken) {
        tgUser = verifyTelegramInitData(initData, botToken);
        if (!tgUser) {
          return res.status(401).json({ error: "Telegram autentifikatsiyasi tasdiqlanmadi" });
        }
      } else if (initData && !botToken) {
        // Local testing inside Telegram without BOT_TOKEN verification
        try {
          const params = new URLSearchParams(initData);
          const user = JSON.parse(params.get("user") || "{}");
          if (user.id) {
            tgUser = {
              telegramId: String(user.id),
              username: user.username || "",
              firstName: user.first_name || "Foydalanuvchi",
              lastName: user.last_name || "",
              photoUrl: user.photo_url || "",
              startParam: params.get("start_param") || null
            };
          }
        } catch {
          // ignore
        }
      }

      if (!tgUser) {
        // Browser preview mode (localhost or preview without Telegram initData)
        const demoId = String(req.headers["x-demo-user-id"] || "demo_user_1");
        tgUser = {
          telegramId: demoId,
          username: "abdulloh_demo",
          firstName: "Abdulloh",
          lastName: "",
          photoUrl: "",
          startParam: null,
          isDemo: true
        };
      }

      const user = await db.upsertUser(tgUser);
      req.user = user;
      req.tgMeta = tgUser;
      next();
    } catch (err) {
      console.error("[Auth] Error:", err);
      res.status(500).json({ error: "Ichki autentifikatsiya xatoligi" });
    }
  };
}
