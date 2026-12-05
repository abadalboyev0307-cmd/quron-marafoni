import "dotenv/config";
import path from "node:path";
import express from "express";
import cors from "cors";
import { webhookCallback } from "grammy";
import { createDatabase } from "./db.js";
import { createAuthMiddleware } from "./auth.js";
import { createTelegramBot } from "./bot.js";
import {
  SURAHS,
  JUZS_META,
  WORLD_STAGES,
  DAILY_ROUTINES,
  RECITERS,
  getWorldStage,
  getMushafPage
} from "./quranData.js";
import { renderWeeklyReportPng, buildWeeklyReportSvg } from "./reportCard.js";

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

async function main() {
  const db = await createDatabase();
  const botRuntime = createTelegramBot(db);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", async (_req, res) => {
    const stats = await db.getGlobalStats();
    res.json({ ok: true, dbMode: db.mode, botEnabled: Boolean(botRuntime), ...stats });
  });

  if (botRuntime && process.env.BOT_MODE === "webhook") {
    app.post("/api/telegram/webhook", webhookCallback(botRuntime.bot, "express"));
  }

  app.post("/api/cron/reminder", async (req, res) => {
    const secret = process.env.CRON_SECRET || "";
    if (secret && req.headers["x-cron-secret"] !== secret) {
      return res.status(403).json({ error: "Ruxsat yo'q" });
    }
    if (!botRuntime) return res.json({ sent: 0 });
    const sent = await botRuntime.sendDailyReminders(req.query.slot || null);
    res.json({ ok: true, sent });
  });

  app.post("/api/cron/weekly", async (req, res) => {
    const secret = process.env.CRON_SECRET || "";
    if (secret && req.headers["x-cron-secret"] !== secret) {
      return res.status(403).json({ error: "Ruxsat yo'q" });
    }
    if (!botRuntime) return res.json({ sent: 0 });
    const sent = await botRuntime.sendAllWeeklyReports();
    res.json({ ok: true, sent });
  });

  // Public Quran metadata & Mushaf Page (1..604) with Tajweed markup
  app.get("/api/quran/meta", (_req, res) => {
    res.json({
      surahs: SURAHS,
      juzs: JUZS_META,
      stages: WORLD_STAGES,
      routines: DAILY_ROUTINES,
      reciters: RECITERS,
      totalPages: 604
    });
  });

  app.get("/api/quran/page/:page", async (req, res) => {
    const pageData = await getMushafPage(req.params.page);
    res.json(pageData);
  });

  // Authenticated Mini App API
  const auth = createAuthMiddleware(db);

  app.get("/api/me", auth, async (req, res) => {
    const todayLog = await db.getTodayLog(req.user.telegramId);
    const globalStats = await db.getGlobalStats();
    const stage = getWorldStage(req.user.totalPoras || 0);
    const botUsername = botRuntime?.getBotUsername?.() || (process.env.BOT_USERNAME || "quronmarafon_bot").replace(/^@/, "");
    res.json({
      user: req.user,
      todayLog,
      stage,
      globalStats,
      botUsername,
      isDemo: Boolean(req.tgMeta?.isDemo)
    });
  });

  // Confirm completed Pora(s) — strictly requires explicit oath checkbox!
  app.post("/api/poras/confirm", auth, async (req, res) => {
    const { poras, oathConfirmed } = req.body || {};
    if (oathConfirmed !== true) {
      return res.status(400).json({
        error: "Tasdiqlash uchun «Allohga qasamki, men shu poralarni o'qidim» katakchasini belgilang."
      });
    }
    if (!Array.isArray(poras) || poras.length === 0) {
      return res.status(400).json({ error: "Kamida bitta porani tanlang." });
    }
    const result = await db.confirmPoras(req.user.telegramId, poras);
    res.json(result);
  });

  app.post("/api/onboarding", auth, async (req, res) => {
    const { displayName, dailyGoal } = req.body || {};
    const clean = String(displayName || "").trim();
    if (clean.length < 2) {
      return res.status(400).json({ error: "Ismingiz kamida 2 ta harfdan iborat bo'lishi kerak" });
    }
    const updated = await db.completeOnboarding(req.user.telegramId, { displayName: clean, dailyGoal });
    res.json({ user: updated });
  });

  app.patch("/api/settings", auth, async (req, res) => {
    const updated = await db.updateSettings(req.user.telegramId, req.body || {});
    res.json({ user: updated });
  });

  app.post("/api/bookmarks/toggle", auth, async (req, res) => {
    const result = await db.toggleBookmark(req.user.telegramId, req.body || {});
    res.json(result);
  });

  app.get("/api/leaderboard", auth, async (req, res) => {
    const period = ["today", "weekly", "all"].includes(req.query.period) ? req.query.period : "weekly";
    const data = await db.getLeaderboard(period, req.user.telegramId);
    res.json(data);
  });

  app.get("/api/daily", auth, async (req, res) => {
    const history = await db.getDailyHistory(req.user.telegramId, 14);
    const todayLog = await db.getTodayLog(req.user.telegramId);
    const weeklyReport = await db.getWeeklyReport(req.user.telegramId);
    res.json({ history, todayLog, weeklyReport, routines: DAILY_ROUTINES });
  });

  app.get("/api/report/card.png", auth, async (req, res) => {
    try {
      const report = await db.getWeeklyReport(req.user.telegramId);
      const botUsername = botRuntime?.getBotUsername?.() || (process.env.BOT_USERNAME || "quronmarafon_uz_bot").replace(/^@/, "");
      const png = await renderWeeklyReportPng(report, botUsername);
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "no-store");
      res.send(png);
    } catch (err) {
      console.error("[Report PNG] Error:", err);
      res.status(500).json({ error: "Hisobot rasmini yaratishda xatolik" });
    }
  });

  app.get("/api/report/card.svg", auth, async (req, res) => {
    const report = await db.getWeeklyReport(req.user.telegramId);
    const botUsername = botRuntime?.getBotUsername?.() || (process.env.BOT_USERNAME || "quronmarafon_bot").replace(/^@/, "");
    res.setHeader("Content-Type", "image/svg+xml");
    res.send(buildWeeklyReportSvg(report, botUsername));
  });

  app.post("/api/report/send-to-telegram", auth, async (req, res) => {
    if (!botRuntime || req.tgMeta?.isDemo) {
      return res.json({ sent: false, reason: "Telegram bot ulanmagan yoki lokal preview rejimi" });
    }
    try {
      await botRuntime.sendWeeklyReportToUser(req.user.telegramId, req.user.telegramId);
      res.json({ sent: true });
    } catch (err) {
      res.status(500).json({ sent: false, error: err.message });
    }
  });

  app.get("/api/teams", auth, async (req, res) => {
    const teams = await db.getUserTeams(req.user.telegramId);
    const globalStats = await db.getGlobalStats();
    res.json({ teams, globalStats });
  });

  app.post("/api/teams", auth, async (req, res) => {
    const name = String(req.body?.name || "").trim();
    if (!name) return res.status(400).json({ error: "Jamoa nomini kiriting" });
    const team = await db.createTeam(req.user.telegramId, name);
    res.json({ team });
  });

  app.post("/api/teams/join", auth, async (req, res) => {
    const code = String(req.body?.code || "").trim();
    const team = await db.joinTeam(req.user.telegramId, code);
    if (!team) return res.status(404).json({ error: "Bunday kodli jamoa topilmadi" });
    res.json({ team });
  });

  app.post("/api/teams/:id/juz", auth, async (req, res) => {
    const { juzNumber, action } = req.body || {};
    const team = await db.updateTeamJuz(req.params.id, juzNumber, req.user, action || "claim");
    if (!team) return res.status(404).json({ error: "Jamoa topilmadi" });
    res.json({ team });
  });

  app.use(express.static(PUBLIC_DIR));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", async () => {
    console.log(`🌙 Qur'on Marafoni server running on http://0.0.0.0:${PORT}`);

    // Self keep-alive: ping own public URL every 10 min so Render free tier never sleeps
    const selfUrl = (process.env.RENDER_EXTERNAL_URL || process.env.WEBAPP_URL || "").replace(/\/$/, "");
    if (selfUrl.startsWith("https://")) {
      setInterval(() => {
        fetch(`${selfUrl}/health`).catch(() => {});
      }, 10 * 60 * 1000);
      console.log(`[KeepAlive] Self-ping enabled: ${selfUrl}/health`);
    }
    if (botRuntime) {
      try {
        await botRuntime.initBotMetadata();
        if (process.env.BOT_MODE === "webhook") {
          const webAppUrl = (process.env.WEBAPP_URL || process.env.RENDER_EXTERNAL_URL || "").replace(/\/$/, "");
          if (webAppUrl.startsWith("https://")) {
            const webhookUrl = `${webAppUrl}/api/telegram/webhook`;
            await botRuntime.bot.api.setWebhook(webhookUrl);
            console.log(`[Bot] Webhook registered: ${webhookUrl}`);
          } else {
            console.warn("[Bot] BOT_MODE=webhook requires HTTPS WEBAPP_URL or RENDER_EXTERNAL_URL!");
          }
        } else {
          await botRuntime.bot.api.deleteWebhook().catch(() => {});
          botRuntime.bot.start({ onStart: () => console.log("[Bot] Long polling started!") });
        }
      } catch (err) {
        console.error("[Bot] Startup setup error (server stays up):", err.message);
      }
    }
  });
}

main().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
