import { Bot, InlineKeyboard, InputFile } from "grammy";
import cron from "node-cron";
import { renderWeeklyReportPng } from "./reportCard.js";

function buildWeeklyCaption(report) {
  return [
    `📊 <b>Haftalik hisobotingiz</b> · ${report.weekRange}`,
    "",
    `📖 <b>${report.weekPoras} pora</b> o'qildi (Xatm: ${report.currentKhatmPoras}/30 pora)`,
    `${report.stageIcon} Bosqichingiz: <b>${report.stageTitle}</b>`,
    `✅ <b>${report.goalDays} kun</b> maqsad bajarildi · 🔥 streak <b>${report.streak} kun</b>`,
    `🏆 Haftalik reytingda <b>${report.rank}-o'rin</b> — eng faol <b>${report.topPercent}%</b> qatorida`,
    `🤝 Yaqinlaringizni ham Qur'onga chorlang — shaxsiy havolangiz: /taklif`,
    "",
    `<i>«Albatta, Allohning Kitobini tilovat qiladiganlar aslo kasodga uchramaydigan tijoratdan umid qilurlar»</i> (Fotir surasi, 29-oyat)`
  ].join("\n");
}

function buildDailyReminderText(displayName) {
  const greeting = displayName ? `Assalomu alaykum, <b>${displayName}</b>` : `Assalomu alaykum, <b>birodarim</b>`;
  return [
    `${greeting}, yaxshimisiz`,
    "",
    `Telefon sizni Allohdan uzoqlashtirishi emas, balki yaqinlashtirishi kerak.`,
    "",
    `Shunday ekan bugun ham Qur'on porangizni o'qishni esdan chiqarmang!`
  ].join("\n");
}

export function createTelegramBot(db) {
  const token = (process.env.BOT_TOKEN || "").trim();
  if (!token) {
    console.log("[Bot] BOT_TOKEN not set — running Mini App & API without Telegram polling.");
    return null;
  }

  const bot = new Bot(token);
  const webAppUrl = (process.env.WEBAPP_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000").replace(/\/$/, "");
  let botUsername = (process.env.BOT_USERNAME || "quronmarafon_uz_bot").replace(/^@/, "");
  const isHttpsWebApp = webAppUrl.startsWith("https://");

  function openAppKeyboard(tab = "") {
    const url = tab ? `${webAppUrl}/?tab=${tab}` : webAppUrl;
    const kb = new InlineKeyboard();
    if (isHttpsWebApp) kb.webApp("🕌 Marafonni ochish", url);
    else kb.url("🕌 Marafonni ochish", url);
    return kb;
  }

  async function sendWeeklyReportToUser(chatId, telegramId) {
    const report = await db.getWeeklyReport(telegramId);
    if (!report) return;

    const caption = buildWeeklyCaption(report);
    const shareText = encodeURIComponent(
      `Men Qur'on Marafonida bu hafta ${report.weekPoras} pora o'qib ${report.rank}-o'rinni oldim! Siz ham qo'shiling:`
    );
    const refLink = encodeURIComponent(`https://t.me/${botUsername}?start=ref_${telegramId}`);
    const shareUrl = `https://t.me/share/url?url=${refLink}&text=${shareText}`;

    const kb = new InlineKeyboard();
    if (isHttpsWebApp) {
      kb.webApp("📊 Batafsil", `${webAppUrl}/?tab=kunlik`).url("📤 Ulashish", shareUrl);
    } else {
      kb.url("📊 Batafsil", `${webAppUrl}/?tab=kunlik`).url("📤 Ulashish", shareUrl);
    }

    try {
      const pngBuffer = await renderWeeklyReportPng(report, botUsername);
      await bot.api.sendPhoto(chatId, new InputFile(pngBuffer, "haftalik-hisobot.png"), {
        caption,
        parse_mode: "HTML",
        reply_markup: kb
      });
    } catch (err) {
      console.warn("[Bot] PNG report fallback to text:", err.message);
      await bot.api.sendMessage(chatId, caption, { parse_mode: "HTML", reply_markup: kb });
    }
  }

  bot.command("start", async (ctx) => {
    const from = ctx.from;
    if (!from) return;

    const user = await db.upsertUser({
      telegramId: String(from.id),
      username: from.username || "",
      firstName: from.first_name || "Foydalanuvchi",
      lastName: from.last_name || ""
    });

    const payload = (ctx.match || "").trim();
    let extraNote = "";

    if (payload.startsWith("ref_")) {
      const applied = await db.applyReferral(user.telegramId, payload.slice(4));
      if (applied) extraNote = "\n\n🤝 Do'stingiz taklifi orqali marafonga qo'shildingiz! Alloh barakali qilsin.";
    } else if (payload.startsWith("team_")) {
      const team = await db.joinTeam(user.telegramId, payload.slice(5));
      if (team) extraNote = `\n\n👥 <b>${team.name}</b> jamoasiga muvaffaqiyatli qo'shildingiz!`;
    }

    const greeting = user.displayName ? `Assalomu alaykum, <b>${user.displayName}</b>! 🌙` : `Assalomu alaykum! 🌙`;
    const text = [
      greeting,
      "",
      `<b>QUR'ON MARAFONI</b>ga xush kelibsiz.`,
      `Ilovani ochib o'zingiz xohlagan ismingizni kiriting — 30 pora bo'yicha xatm qiling, tajvidli Mushafdan o'qing va har bir pora bilan sahroni nurli bog' va qasrlarga aylantiring.`,
      "",
      `<i>Oz bo'lsa ham, doimiy bo'lsin!</i>${extraNote}`
    ].join("\n");

    await ctx.reply(text, { parse_mode: "HTML", reply_markup: openAppKeyboard() });
  });

  bot.command("taklif", async (ctx) => {
    const from = ctx.from;
    if (!from) return;
    const user = await db.upsertUser({
      telegramId: String(from.id)
    });
    const cleanBotLink = `https://t.me/${botUsername}`;
    const refLink = `https://t.me/${botUsername}?start=ref_${user.telegramId}`;
    const inviteText =
      `Ushbu bot orqali har kuni Qur'oni Karim o'qib, 30 pora xatm qilishingiz mumkin. O'zi sizga eslatadi va ilhomlantiradi.`;
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(cleanBotLink)}&text=${encodeURIComponent(inviteText)}`;

    // 1. Short stats notice + personal tracking link
    await ctx.reply(
      `🤝 <b>Yaqinlaringizni Qur'onga chorlang — savobi sizga ham!</b>\n👥 Siz orqali qo'shilganlar: <b>${user.referralCount || 0} nafar</b>\n🔗 Shaxsiy hisob havolangiz: <code>${refLink}</code>\n\nChiroyli kartochkali xabarni do'stlaringizga yuboring (Forward) yoki pastdagi tugmani bosing 👇`,
      { parse_mode: "HTML" }
    );

    // 2. Clean forward-ready message using clean t.me/bot link so Telegram ALWAYS renders the rich logo card!
    await ctx.reply(`${inviteText} ${cleanBotLink}`, {
      link_preview_options: {
        is_disabled: false,
        url: cleanBotLink,
        prefer_small_media: true,
        show_above_text: false
      },
      reply_markup: new InlineKeyboard().url("📤 Do'stlarga yuborish", shareUrl)
    });
  });

  bot.command("hisobot", async (ctx) => {
    const from = ctx.from;
    if (!from) return;
    await db.upsertUser({
      telegramId: String(from.id),
      username: from.username || "",
      firstName: from.first_name || "Foydalanuvchi"
    });
    await sendWeeklyReportToUser(ctx.chat.id, String(from.id));
  });

  bot.command("eslatma", async (ctx) => {
    const from = ctx.from;
    if (!from) return;
    const user = await db.upsertUser({
      telegramId: String(from.id),
      username: from.username || "",
      firstName: from.first_name || "Foydalanuvchi"
    });
    const nextState = !user.reminderEnabled;
    await db.updateSettings(user.telegramId, { reminderEnabled: nextState });
    await ctx.reply(
      nextState
        ? "🔔 Kunlik Qur'on eslatmalari <b>yoqildi</b>!"
        : "🔕 Kunlik eslatmalar <b>o'chirildi</b>.",
      { parse_mode: "HTML" }
    );
  });

  bot.catch((err) => console.error("[Bot] Unhandled error:", err.error || err));

  async function sendDailyReminders(targetHourMinute = null) {
    const users = await db.getAllUsersForNotifications();
    let sent = 0;
    for (const u of users) {
      if (!u.reminderEnabled) continue;
      if (targetHourMinute && u.reminderTime !== targetHourMinute) continue;
      try {
        await bot.api.sendMessage(u.telegramId, buildDailyReminderText(u.displayName), {
          parse_mode: "HTML",
          reply_markup: openAppKeyboard()
        });
        sent++;
      } catch (err) {
        console.warn(`[Bot] Could not send reminder to ${u.telegramId}:`, err.message);
      }
    }
    return sent;
  }

  async function sendAllWeeklyReports() {
    const users = await db.getAllUsersForNotifications();
    let sent = 0;
    for (const u of users) {
      try {
        await sendWeeklyReportToUser(u.telegramId, u.telegramId);
        sent++;
      } catch (err) {
        console.warn(`[Bot] Could not send weekly report to ${u.telegramId}:`, err.message);
      }
    }
    return sent;
  }

  async function initBotMetadata() {
    try {
      const me = await bot.api.getMe();
      botUsername = me.username || botUsername;
      await bot.api.setMyShortDescription({
        short_description: "Ushbu bot orqali har kuni Qur'oni Karim o'qib, 30 pora xatm qilishingiz mumkin. O'zi sizga eslatadi va ilhomlantiradi."
      });
      await bot.api.setMyDescription({
        description: "🌙 QUR'ON MARAFONI\n\n• 30 pora bo'yicha Qur'on xatm rejasi\n• Ilova ichida tajvid rangli Madina Mushafi (604 bet)\n• Har bir pora bilan sahrodan nurli qasrlargacha jonlanadigan bog'\n• Haqiqiy reyting, jamoaviy xatm va kunlik eslatmalar\n\nOz bo'lsa ham, doimiy bo'lsin!"
      });
      await bot.api.setMyCommands([
        { command: "start", description: "Marafonni boshlash" },
        { command: "hisobot", description: "Haftalik hisobot kartochkasi" },
        { command: "taklif", description: "Do'stlarni taklif qilish" },
        { command: "eslatma", description: "Kunlik eslatmani yoqish/o'chirish" }
      ]);
      if (isHttpsWebApp) {
        await bot.api.setChatMenuButton({
          menu_button: {
            type: "web_app",
            text: "Marafon",
            web_app: { url: webAppUrl }
          }
        });
      }
      console.log(`[Bot] Connected as @${botUsername}`);
    } catch (err) {
      console.error("[Bot] Metadata setup warning:", err.message);
    }
  }

  cron.schedule(
    "0 * * * *",
    async () => {
      const hh = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Tashkent",
        hour: "2-digit",
        hour12: false
      }).format(new Date());
      await sendDailyReminders(`${hh}:00`);
    },
    { timezone: "Asia/Tashkent" }
  );

  cron.schedule("0 20 * * 0", () => sendAllWeeklyReports(), { timezone: "Asia/Tashkent" });

  return {
    bot,
    initBotMetadata,
    sendDailyReminders,
    sendAllWeeklyReports,
    sendWeeklyReportToUser,
    getBotUsername: () => botUsername
  };
}
