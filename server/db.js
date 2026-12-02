import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import pg from "pg";
import { getWorldStage } from "./quranData.js";

const { Pool } = pg;

const DATA_DIR = path.resolve(process.cwd(), "data");
const JSON_DB_PATH = path.join(DATA_DIR, "db.json");

export function getTashkentDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year").value;
  const m = parts.find((p) => p.type === "month").value;
  const d = parts.find((p) => p.type === "day").value;
  return `${y}-${m}-${d}`;
}

export function getYesterdayTashkent(todayStr) {
  const [y, m, d] = todayStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
  return getTashkentDateString(dt);
}

export function getLastNDates(n = 7) {
  const today = getTashkentDateString();
  const [y, m, d] = today.split("-").map(Number);
  const dates = [];
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i, 12, 0, 0));
    dates.push(getTashkentDateString(dt));
  }
  return dates;
}

export function formatUzWeekRange(dates) {
  const months = [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"
  ];
  const first = dates[0].split("-").map(Number);
  const last = dates[dates.length - 1].split("-").map(Number);
  if (first[1] === last[1]) {
    return `${first[2]}–${last[2]} ${months[last[1] - 1]}`;
  }
  return `${first[2]} ${months[first[1] - 1]} – ${last[2]} ${months[last[1] - 1]}`;
}

function generateTeamCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

function createDefaultUser(tgUser) {
  return {
    telegramId: String(tgUser.telegramId),
    displayName: "", // User chooses their own name on first launch — never auto-copy Telegram profile name
    onboarded: false,
    dailyGoal: 1, // daily goal in PORAS (juz)
    streak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    totalPoras: 0,
    khatmCount: 0,
    completedPoras: [], // current Khatm round poras 1..30
    lastPage: 1,
    bookmarks: [], // [{ page, surahName, juz, createdAt }]
    reciter: "ar.alafasy",
    tajweedColors: true,
    mushafFontSize: 25,
    reminderEnabled: true,
    reminderTime: "06:00",
    referredBy: null,
    referralCount: 0,
    createdAt: new Date().toISOString()
  };
}

// ============================================================
// Local JSON Store — ZERO fake/seeded users (only real users!)
// ============================================================
class LocalJsonDB {
  constructor() {
    this.mode = "local-json";
    this.state = {
      users: {},
      dailyLogs: {}, // key: `${telegramId}:${date}`
      teams: {},
      teamMembers: {},
      teamJuzs: {}
    };
  }

  async init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(JSON_DB_PATH)) {
      try {
        const raw = fs.readFileSync(JSON_DB_PATH, "utf8");
        this.state = { ...this.state, ...JSON.parse(raw) };
      } catch (err) {
        console.warn("[DB] Failed reading local db.json, initializing fresh store:", err.message);
      }
    }
    this._save();
  }

  _save() {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(this.state, null, 2), "utf8");
  }

  async upsertUser(tgUser) {
    const id = String(tgUser.telegramId);
    let user = this.state.users[id];
    if (!user) {
      user = createDefaultUser(tgUser);
      this.state.users[id] = user;
      this._save();
    }
    return user;
  }

  async completeOnboarding(telegramId, { displayName, dailyGoal }) {
    const user = this.state.users[String(telegramId)];
    if (!user) return null;
    const clean = String(displayName || "").trim().slice(0, 32);
    if (clean.length < 2) return null;
    user.displayName = clean;
    user.onboarded = true;
    if (dailyGoal !== undefined) {
      user.dailyGoal = Math.max(1, Math.min(30, Number(dailyGoal) || 1));
    }
    this._save();
    return user;
  }

  async getUser(telegramId) {
    return this.state.users[String(telegramId)] || null;
  }

  async getAllUsersForNotifications() {
    return Object.values(this.state.users).filter((u) => !u.telegramId.startsWith("demo_"));
  }

  async applyReferral(newUserId, inviterId) {
    const uid = String(newUserId);
    const inv = String(inviterId);
    if (uid === inv) return false;
    const user = this.state.users[uid];
    const inviter = this.state.users[inv];
    if (!user || !inviter || user.referredBy) return false;
    user.referredBy = inv;
    inviter.referralCount = (inviter.referralCount || 0) + 1;
    this._save();
    return true;
  }

  async updateSettings(telegramId, patch) {
    const user = this.state.users[String(telegramId)];
    if (!user) return null;
    const allowed = [
      "displayName", "dailyGoal", "reciter", "tajweedColors", "mushafFontSize",
      "reminderEnabled", "reminderTime", "lastPage"
    ];
    for (const key of allowed) {
      if (patch[key] !== undefined) {
        if (key === "displayName") {
          const clean = String(patch[key]).trim().slice(0, 32);
          if (clean.length >= 2) {
            user.displayName = clean;
            user.onboarded = true;
          }
        } else {
          user[key] = patch[key];
        }
      }
    }
    user.dailyGoal = Math.max(1, Math.min(30, Number(user.dailyGoal) || 1));
    user.lastPage = Math.max(1, Math.min(604, Number(user.lastPage) || 1));
    this._save();
    return user;
  }

  async toggleBookmark(telegramId, { page, surahName, juz }) {
    const user = this.state.users[String(telegramId)];
    if (!user) return null;
    const p = Math.max(1, Math.min(604, Number(page) || 1));
    const list = Array.isArray(user.bookmarks) ? [...user.bookmarks] : [];
    const idx = list.findIndex((b) => b.page === p);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({ page: p, surahName: surahName || `Bet ${p}`, juz: juz || 1, createdAt: new Date().toISOString() });
      added = true;
    }
    user.bookmarks = list;
    this._save();
    return { user, added };
  }

  /**
   * Records 1 or more completed PORAS after user explicitly ticked the oath checkbox.
   */
  async confirmPoras(telegramId, porasList = []) {
    const id = String(telegramId);
    const user = this.state.users[id];
    if (!user) return null;

    const cleanPoras = Array.from(
      new Set(
        porasList
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 30)
      )
    ).sort((a, b) => a - b);

    if (cleanPoras.length === 0) return null;

    const prevStage = getWorldStage(user.totalPoras || 0);
    const today = getTashkentDateString();
    const yesterday = getYesterdayTashkent(today);

    // Filter out poras already marked in current Khatm round so user doesn't double-count accidentally
    const currentSet = new Set(user.completedPoras || []);
    const newlyRead = cleanPoras.filter((p) => !currentSet.has(p));
    if (newlyRead.length === 0) {
      return {
        user,
        todayLog: await this.getTodayLog(id),
        addedCount: 0,
        khatmCompleted: false,
        stageUpgraded: false,
        stage: prevStage
      };
    }

    // Update streak
    if (user.lastActiveDate !== today) {
      user.streak = user.lastActiveDate === yesterday ? (user.streak || 0) + 1 : 1;
      user.lastActiveDate = today;
      if (user.streak > (user.bestStreak || 0)) user.bestStreak = user.streak;
    }

    for (const p of newlyRead) currentSet.add(p);
    user.totalPoras = (user.totalPoras || 0) + newlyRead.length;

    let khatmCompleted = false;
    if (currentSet.size >= 30) {
      user.khatmCount = (user.khatmCount || 0) + 1;
      user.completedPoras = [];
      khatmCompleted = true;
    } else {
      user.completedPoras = Array.from(currentSet).sort((a, b) => a - b);
    }

    const logKey = `${id}:${today}`;
    let log = this.state.dailyLogs[logKey];
    if (!log) {
      log = {
        telegramId: id,
        date: today,
        porasCount: 0,
        porasList: [],
        goalMet: false
      };
      this.state.dailyLogs[logKey] = log;
    }
    log.porasCount += newlyRead.length;
    log.porasList = [...(log.porasList || []), ...newlyRead];
    log.goalMet = log.porasCount >= (user.dailyGoal || 1);

    const newStage = getWorldStage(user.totalPoras);
    this._save();

    return {
      user,
      todayLog: log,
      addedCount: newlyRead.length,
      khatmCompleted,
      stageUpgraded: newStage.level > prevStage.level,
      stage: newStage
    };
  }

  async getTodayLog(telegramId) {
    const today = getTashkentDateString();
    return (
      this.state.dailyLogs[`${String(telegramId)}:${today}`] || {
        telegramId: String(telegramId),
        date: today,
        porasCount: 0,
        porasList: [],
        goalMet: false
      }
    );
  }

  async getDailyHistory(telegramId, days = 14) {
    const id = String(telegramId);
    const dates = getLastNDates(days);
    return dates.map((date) => {
      const log = this.state.dailyLogs[`${id}:${date}`];
      return {
        date,
        porasCount: log?.porasCount || 0,
        porasList: log?.porasList || [],
        goalMet: Boolean(log?.goalMet)
      };
    });
  }

  async getLeaderboard(period = "weekly", currentUserId = null) {
    const users = Object.values(this.state.users);
    const today = getTashkentDateString();
    const weekDates = new Set(getLastNDates(7));

    const scored = users.map((u) => {
      let score = 0;
      if (period === "today") {
        score = this.state.dailyLogs[`${u.telegramId}:${today}`]?.porasCount || 0;
      } else if (period === "weekly") {
        for (const d of weekDates) {
          score += this.state.dailyLogs[`${u.telegramId}:${d}`]?.porasCount || 0;
        }
      } else {
        score = u.totalPoras || 0;
      }
      const stage = getWorldStage(u.totalPoras || 0);
      return {
        telegramId: u.telegramId,
        displayName: u.displayName || "Ishtirokchi",
        streak: u.streak || 0,
        khatmCount: u.khatmCount || 0,
        stageIcon: stage.icon,
        stageTitle: stage.title,
        score
      };
    });

    scored.sort((a, b) => b.score - a.score || b.khatmCount - a.khatmCount || b.streak - a.streak);
    const totalParticipants = scored.length;
    const ranked = scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
    const me = currentUserId ? ranked.find((r) => r.telegramId === String(currentUserId)) : null;
    const topPercent = me && totalParticipants > 0 ? Math.max(1, Math.ceil((me.rank / totalParticipants) * 100)) : 100;

    return {
      period,
      totalParticipants,
      top: ranked.slice(0, 50),
      me: me ? { ...me, topPercent } : null
    };
  }

  async getWeeklyReport(telegramId) {
    const id = String(telegramId);
    const user = this.state.users[id];
    if (!user) return null;

    const dates = getLastNDates(7);
    let weekPoras = 0;
    let goalDays = 0;
    for (const d of dates) {
      const log = this.state.dailyLogs[`${id}:${d}`];
      if (log) {
        weekPoras += log.porasCount || 0;
        if (log.goalMet) goalDays++;
      }
    }

    const lb = await this.getLeaderboard("weekly", id);
    const stage = getWorldStage(user.totalPoras || 0);

    return {
      weekRange: formatUzWeekRange(dates),
      weekPoras,
      totalPoras: user.totalPoras || 0,
      currentKhatmPoras: (user.completedPoras || []).length,
      khatmCount: user.khatmCount || 0,
      goalDays,
      streak: user.streak || 0,
      rank: lb.me?.rank || 1,
      topPercent: lb.me?.topPercent || 100,
      totalParticipants: lb.totalParticipants,
      stageTitle: stage.title,
      stageIcon: stage.icon,
      displayName: user.displayName || "Ishtirokchi",
      telegramId: user.telegramId
    };
  }

  async getGlobalStats() {
    const today = getTashkentDateString();
    let todayPoras = 0;
    let allTimePoras = 0;
    const totalUsers = Object.keys(this.state.users).length;

    for (const u of Object.values(this.state.users)) {
      allTimePoras += u.totalPoras || 0;
      todayPoras += this.state.dailyLogs[`${u.telegramId}:${today}`]?.porasCount || 0;
    }
    return { totalUsers, todayPoras, allTimePoras };
  }

  async createTeam(telegramId, name) {
    const id = generateTeamCode();
    this.state.teams[id] = {
      id,
      name: String(name || "Qur'on Jamoasi").trim().slice(0, 48),
      creatorId: String(telegramId),
      khatmRound: 1,
      createdAt: new Date().toISOString()
    };
    this.state.teamMembers[`${id}:${String(telegramId)}`] = {
      teamId: id,
      telegramId: String(telegramId),
      joinedAt: new Date().toISOString()
    };
    this._save();
    return this.getTeamDetails(id);
  }

  async joinTeam(telegramId, teamCode) {
    const id = String(teamCode || "").trim().toUpperCase();
    if (!this.state.teams[id]) return null;
    this.state.teamMembers[`${id}:${String(telegramId)}`] = {
      teamId: id,
      telegramId: String(telegramId),
      joinedAt: new Date().toISOString()
    };
    this._save();
    return this.getTeamDetails(id);
  }

  async getUserTeams(telegramId) {
    const uid = String(telegramId);
    const teamIds = Object.values(this.state.teamMembers)
      .filter((m) => m.telegramId === uid)
      .map((m) => m.teamId);

    const results = [];
    for (const tid of teamIds) {
      const details = await this.getTeamDetails(tid);
      if (details) results.push(details);
    }
    return results;
  }

  async getTeamDetails(teamId) {
    const team = this.state.teams[teamId];
    if (!team) return null;

    const memberIds = Object.values(this.state.teamMembers)
      .filter((m) => m.teamId === teamId)
      .map((m) => m.telegramId);

    const members = memberIds
      .map((mid) => this.state.users[mid])
      .filter(Boolean)
      .map((u) => ({
        telegramId: u.telegramId,
        displayName: u.displayName || "Ishtirokchi",
        totalPoras: u.totalPoras || 0,
        streak: u.streak || 0
      }))
      .sort((a, b) => b.totalPoras - a.totalPoras);

    const juzs = Array.from({ length: 30 }, (_, idx) => {
      const num = idx + 1;
      const entry = this.state.teamJuzs[`${teamId}:${num}`];
      return {
        juzNumber: num,
        claimedBy: entry?.claimedBy || null,
        claimedName: entry?.claimedName || null,
        status: entry?.status || "open"
      };
    });

    return {
      ...team,
      memberCount: members.length,
      members,
      juzs,
      completedCount: juzs.filter((j) => j.status === "done").length
    };
  }

  async updateTeamJuz(teamId, juzNumber, user, action) {
    const team = this.state.teams[teamId];
    if (!team) return null;
    const num = Math.max(1, Math.min(30, Number(juzNumber)));
    const key = `${teamId}:${num}`;
    const existing = this.state.teamJuzs[key];

    this.state.teamMembers[`${teamId}:${user.telegramId}`] = {
      teamId,
      telegramId: user.telegramId,
      joinedAt: new Date().toISOString()
    };

    if (action === "release") {
      if (existing && (existing.claimedBy === user.telegramId || team.creatorId === user.telegramId)) {
        delete this.state.teamJuzs[key];
      }
    } else if (action === "done") {
      this.state.teamJuzs[key] = {
        teamId,
        juzNumber: num,
        claimedBy: user.telegramId,
        claimedName: user.displayName || "Ishtirokchi",
        status: "done",
        updatedAt: new Date().toISOString()
      };
    } else {
      if (!existing || existing.status === "open" || existing.claimedBy === user.telegramId) {
        this.state.teamJuzs[key] = {
          teamId,
          juzNumber: num,
          claimedBy: user.telegramId,
          claimedName: user.displayName || "Ishtirokchi",
          status: "reading",
          updatedAt: new Date().toISOString()
        };
      }
    }

    const allDone = Array.from({ length: 30 }, (_, i) => this.state.teamJuzs[`${teamId}:${i + 1}`])
      .every((j) => j && j.status === "done");
    if (allDone) {
      team.khatmRound = (team.khatmRound || 1) + 1;
      for (let i = 1; i <= 30; i++) delete this.state.teamJuzs[`${teamId}:${i}`];
    }

    this._save();
    return this.getTeamDetails(teamId);
  }
}

// ============================================================
// PostgreSQL Store (for 24/7 online cloud hosting)
// ============================================================
class PostgresDB {
  constructor(connectionString) {
    this.mode = "postgres";
    this.connectionString = connectionString;
    const isInternalOrLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1") ||
      /@dpg-[a-z0-9-]+-[a-z](?::\d+)?\//i.test(connectionString);
    this.useSsl = !isInternalOrLocal;
    this.pool = new Pool({
      connectionString,
      ssl: this.useSsl ? { rejectUnauthorized: false } : false
    });
  }

  async init() {
    const schemaSql = `
      CREATE TABLE IF NOT EXISTS users (
        telegram_id TEXT PRIMARY KEY,
        display_name TEXT DEFAULT '',
        onboarded BOOLEAN DEFAULT FALSE,
        daily_goal INTEGER DEFAULT 1,
        streak INTEGER DEFAULT 0,
        best_streak INTEGER DEFAULT 0,
        last_active_date TEXT,
        total_poras INTEGER DEFAULT 0,
        khatm_count INTEGER DEFAULT 0,
        completed_poras JSONB DEFAULT '[]'::jsonb,
        last_page INTEGER DEFAULT 1,
        bookmarks JSONB DEFAULT '[]'::jsonb,
        reciter TEXT DEFAULT 'ar.alafasy',
        tajweed_colors BOOLEAN DEFAULT TRUE,
        mushaf_font_size INTEGER DEFAULT 25,
        reminder_enabled BOOLEAN DEFAULT TRUE,
        reminder_time TEXT DEFAULT '06:00',
        referred_by TEXT,
        referral_count INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS daily_logs (
        telegram_id TEXT NOT NULL,
        date TEXT NOT NULL,
        poras_count INTEGER DEFAULT 0,
        poras_list JSONB DEFAULT '[]'::jsonb,
        goal_met BOOLEAN DEFAULT FALSE,
        PRIMARY KEY (telegram_id, date)
      );

      CREATE TABLE IF NOT EXISTS teams (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        creator_id TEXT NOT NULL,
        khatm_round INTEGER DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS team_members (
        team_id TEXT NOT NULL,
        telegram_id TEXT NOT NULL,
        joined_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (team_id, telegram_id)
      );

      CREATE TABLE IF NOT EXISTS team_juzs (
        team_id TEXT NOT NULL,
        juz_number INTEGER NOT NULL,
        claimed_by TEXT,
        claimed_name TEXT,
        status TEXT DEFAULT 'open',
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (team_id, juz_number)
      );

      CREATE INDEX IF NOT EXISTS idx_daily_logs_date ON daily_logs(date);
    `;

    try {
      await this.pool.query(schemaSql);
    } catch (err) {
      // Automatically retry with opposite SSL setting (handles both internal and external Render/cloud Postgres)
      console.warn(`[DB] First PG connect failed (${err.message}), retrying with SSL=${!this.useSsl}...`);
      await this.pool.end().catch(() => {});
      this.useSsl = !this.useSsl;
      this.pool = new Pool({
        connectionString: this.connectionString,
        ssl: this.useSsl ? { rejectUnauthorized: false } : false
      });
      await this.pool.query(schemaSql);
    }
  }

  _mapUser(r) {
    if (!r) return null;
    return {
      telegramId: r.telegram_id,
      displayName: r.display_name || "",
      onboarded: Boolean(r.onboarded),
      dailyGoal: r.daily_goal || 1,
      streak: r.streak || 0,
      bestStreak: r.best_streak || 0,
      lastActiveDate: r.last_active_date,
      totalPoras: r.total_poras || 0,
      khatmCount: r.khatm_count || 0,
      completedPoras: r.completed_poras || [],
      lastPage: r.last_page || 1,
      bookmarks: r.bookmarks || [],
      reciter: r.reciter || "ar.alafasy",
      tajweedColors: r.tajweed_colors !== false,
      mushafFontSize: r.mushaf_font_size || 25,
      reminderEnabled: r.reminder_enabled !== false,
      reminderTime: r.reminder_time || "06:00",
      referredBy: r.referred_by,
      referralCount: r.referral_count || 0,
      createdAt: r.created_at
    };
  }

  async upsertUser(tgUser) {
    await this.pool.query(
      `INSERT INTO users (telegram_id) VALUES ($1) ON CONFLICT (telegram_id) DO NOTHING`,
      [String(tgUser.telegramId)]
    );
    return this.getUser(tgUser.telegramId);
  }

  async completeOnboarding(telegramId, { displayName, dailyGoal }) {
    const clean = String(displayName || "").trim().slice(0, 32);
    if (clean.length < 2) return null;
    const goal = Math.max(1, Math.min(30, Number(dailyGoal) || 1));
    const { rows } = await this.pool.query(
      `UPDATE users SET display_name = $1, onboarded = TRUE, daily_goal = $2 WHERE telegram_id = $3 RETURNING *`,
      [clean, goal, String(telegramId)]
    );
    return this._mapUser(rows[0]);
  }

  async getUser(telegramId) {
    const { rows } = await this.pool.query("SELECT * FROM users WHERE telegram_id = $1", [String(telegramId)]);
    return this._mapUser(rows[0]);
  }

  async getAllUsersForNotifications() {
    const { rows } = await this.pool.query("SELECT * FROM users WHERE telegram_id NOT LIKE 'demo_%'");
    return rows.map((r) => this._mapUser(r));
  }

  async applyReferral(newUserId, inviterId) {
    const uid = String(newUserId);
    const inv = String(inviterId);
    if (uid === inv) return false;
    const { rowCount } = await this.pool.query(
      "UPDATE users SET referred_by = $2 WHERE telegram_id = $1 AND referred_by IS NULL",
      [uid, inv]
    );
    if (rowCount > 0) {
      await this.pool.query("UPDATE users SET referral_count = referral_count + 1 WHERE telegram_id = $1", [inv]);
      return true;
    }
    return false;
  }

  async updateSettings(telegramId, patch) {
    const fieldMap = {
      displayName: "display_name",
      dailyGoal: "daily_goal",
      reciter: "reciter",
      tajweedColors: "tajweed_colors",
      mushafFontSize: "mushaf_font_size",
      reminderEnabled: "reminder_enabled",
      reminderTime: "reminder_time",
      lastPage: "last_page"
    };
    const sets = [];
    const vals = [];
    let i = 1;
    for (const [jsKey, col] of Object.entries(fieldMap)) {
      if (patch[jsKey] !== undefined) {
        let v = patch[jsKey];
        if (jsKey === "displayName") {
          v = String(v).trim().slice(0, 32);
          if (v.length < 2) continue;
          sets.push(`onboarded = TRUE`);
        }
        if (jsKey === "dailyGoal") v = Math.max(1, Math.min(30, Number(v) || 1));
        if (jsKey === "lastPage") v = Math.max(1, Math.min(604, Number(v) || 1));
        sets.push(`${col} = $${i++}`);
        vals.push(v);
      }
    }
    if (!sets.length) return this.getUser(telegramId);
    vals.push(String(telegramId));
    const { rows } = await this.pool.query(
      `UPDATE users SET ${sets.join(", ")} WHERE telegram_id = $${i} RETURNING *`,
      vals
    );
    return this._mapUser(rows[0]);
  }

  async toggleBookmark(telegramId, { page, surahName, juz }) {
    const user = await this.getUser(telegramId);
    if (!user) return null;
    const p = Math.max(1, Math.min(604, Number(page) || 1));
    const list = Array.isArray(user.bookmarks) ? [...user.bookmarks] : [];
    const idx = list.findIndex((b) => b.page === p);
    let added = false;
    if (idx >= 0) list.splice(idx, 1);
    else {
      list.unshift({ page: p, surahName: surahName || `Bet ${p}`, juz: juz || 1, createdAt: new Date().toISOString() });
      added = true;
    }
    const { rows } = await this.pool.query(
      "UPDATE users SET bookmarks = $1::jsonb WHERE telegram_id = $2 RETURNING *",
      [JSON.stringify(list), String(telegramId)]
    );
    return { user: this._mapUser(rows[0]), added };
  }

  async confirmPoras(telegramId, porasList = []) {
    const id = String(telegramId);
    const user = await this.getUser(id);
    if (!user) return null;

    const cleanPoras = Array.from(
      new Set(porasList.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 30))
    ).sort((a, b) => a - b);
    if (!cleanPoras.length) return null;

    const prevStage = getWorldStage(user.totalPoras || 0);
    const currentSet = new Set(user.completedPoras || []);
    const newlyRead = cleanPoras.filter((p) => !currentSet.has(p));
    if (!newlyRead.length) {
      return {
        user,
        todayLog: await this.getTodayLog(id),
        addedCount: 0,
        khatmCompleted: false,
        stageUpgraded: false,
        stage: prevStage
      };
    }

    const today = getTashkentDateString();
    const yesterday = getYesterdayTashkent(today);
    let streak = user.streak || 0;
    let bestStreak = user.bestStreak || 0;
    if (user.lastActiveDate !== today) {
      streak = user.lastActiveDate === yesterday ? streak + 1 : 1;
      if (streak > bestStreak) bestStreak = streak;
    }

    for (const p of newlyRead) currentSet.add(p);
    const newTotal = (user.totalPoras || 0) + newlyRead.length;
    let khatmCount = user.khatmCount || 0;
    let khatmCompleted = false;
    let nextCompleted = Array.from(currentSet).sort((a, b) => a - b);
    if (currentSet.size >= 30) {
      khatmCount += 1;
      nextCompleted = [];
      khatmCompleted = true;
    }

    const { rows: uRows } = await this.pool.query(
      `UPDATE users SET
         streak = $1, best_streak = $2, last_active_date = $3,
         total_poras = $4, khatm_count = $5, completed_poras = $6::jsonb
       WHERE telegram_id = $7 RETURNING *`,
      [streak, bestStreak, today, newTotal, khatmCount, JSON.stringify(nextCompleted), id]
    );
    const updatedUser = this._mapUser(uRows[0]);

    const existingLog = await this.getTodayLog(id);
    const newPorasCount = (existingLog.porasCount || 0) + newlyRead.length;
    const newPorasList = [...(existingLog.porasList || []), ...newlyRead];
    const goalMet = newPorasCount >= (updatedUser.dailyGoal || 1);

    await this.pool.query(
      `INSERT INTO daily_logs (telegram_id, date, poras_count, poras_list, goal_met)
       VALUES ($1, $2, $3, $4::jsonb, $5)
       ON CONFLICT (telegram_id, date) DO UPDATE SET
         poras_count = $3, poras_list = $4::jsonb, goal_met = $5`,
      [id, today, newPorasCount, JSON.stringify(newPorasList), goalMet]
    );

    const newStage = getWorldStage(updatedUser.totalPoras);
    return {
      user: updatedUser,
      todayLog: { telegramId: id, date: today, porasCount: newPorasCount, porasList: newPorasList, goalMet },
      addedCount: newlyRead.length,
      khatmCompleted,
      stageUpgraded: newStage.level > prevStage.level,
      stage: newStage
    };
  }

  async getTodayLog(telegramId) {
    const today = getTashkentDateString();
    const { rows } = await this.pool.query(
      "SELECT * FROM daily_logs WHERE telegram_id = $1 AND date = $2",
      [String(telegramId), today]
    );
    if (!rows[0]) {
      return { telegramId: String(telegramId), date: today, porasCount: 0, porasList: [], goalMet: false };
    }
    return {
      telegramId: rows[0].telegram_id,
      date: rows[0].date,
      porasCount: rows[0].poras_count || 0,
      porasList: rows[0].poras_list || [],
      goalMet: Boolean(rows[0].goal_met)
    };
  }

  async getDailyHistory(telegramId, days = 14) {
    const dates = getLastNDates(days);
    const { rows } = await this.pool.query(
      "SELECT * FROM daily_logs WHERE telegram_id = $1 AND date = ANY($2)",
      [String(telegramId), dates]
    );
    const byDate = new Map(rows.map((r) => [r.date, r]));
    return dates.map((date) => {
      const r = byDate.get(date);
      return {
        date,
        porasCount: r?.poras_count || 0,
        porasList: r?.poras_list || [],
        goalMet: Boolean(r?.goal_met)
      };
    });
  }

  async getLeaderboard(period = "weekly", currentUserId = null) {
    let rows;
    if (period === "today") {
      const today = getTashkentDateString();
      ({ rows } = await this.pool.query(
        `SELECT u.telegram_id, u.display_name, u.streak, u.total_poras, u.khatm_count,
                COALESCE(d.poras_count, 0)::int AS score
         FROM users u
         LEFT JOIN daily_logs d ON d.telegram_id = u.telegram_id AND d.date = $1
         ORDER BY score DESC, u.khatm_count DESC, u.streak DESC`,
        [today]
      ));
    } else if (period === "weekly") {
      const dates = getLastNDates(7);
      ({ rows } = await this.pool.query(
        `SELECT u.telegram_id, u.display_name, u.streak, u.total_poras, u.khatm_count,
                COALESCE(SUM(d.poras_count), 0)::int AS score
         FROM users u
         LEFT JOIN daily_logs d ON d.telegram_id = u.telegram_id AND d.date = ANY($1)
         GROUP BY u.telegram_id
         ORDER BY score DESC, u.khatm_count DESC, u.streak DESC`,
        [dates]
      ));
    } else {
      ({ rows } = await this.pool.query(
        `SELECT telegram_id, display_name, streak, total_poras, khatm_count, total_poras::int AS score
         FROM users
         ORDER BY score DESC, khatm_count DESC, streak DESC`
      ));
    }

    const totalParticipants = rows.length;
    const ranked = rows.map((r, idx) => {
      const stage = getWorldStage(r.total_poras || 0);
      return {
        telegramId: r.telegram_id,
        displayName: r.display_name || "Ishtirokchi",
        streak: r.streak,
        khatmCount: r.khatm_count || 0,
        stageIcon: stage.icon,
        stageTitle: stage.title,
        score: r.score,
        rank: idx + 1
      };
    });

    const me = currentUserId ? ranked.find((r) => r.telegramId === String(currentUserId)) : null;
    const topPercent = me && totalParticipants > 0 ? Math.max(1, Math.ceil((me.rank / totalParticipants) * 100)) : 100;

    return {
      period,
      totalParticipants,
      top: ranked.slice(0, 50),
      me: me ? { ...me, topPercent } : null
    };
  }

  async getWeeklyReport(telegramId) {
    const id = String(telegramId);
    const user = await this.getUser(id);
    if (!user) return null;

    const history = await this.getDailyHistory(id, 7);
    const dates = history.map((h) => h.date);
    let weekPoras = 0;
    let goalDays = 0;
    for (const h of history) {
      weekPoras += h.porasCount;
      if (h.goalMet) goalDays++;
    }

    const lb = await this.getLeaderboard("weekly", id);
    const stage = getWorldStage(user.totalPoras || 0);

    return {
      weekRange: formatUzWeekRange(dates),
      weekPoras,
      totalPoras: user.totalPoras || 0,
      currentKhatmPoras: (user.completedPoras || []).length,
      khatmCount: user.khatmCount || 0,
      goalDays,
      streak: user.streak || 0,
      rank: lb.me?.rank || 1,
      topPercent: lb.me?.topPercent || 100,
      totalParticipants: lb.totalParticipants,
      stageTitle: stage.title,
      stageIcon: stage.icon,
      displayName: user.displayName || "Ishtirokchi",
      telegramId: user.telegramId
    };
  }

  async getGlobalStats() {
    const today = getTashkentDateString();
    const { rows: uRows } = await this.pool.query(
      "SELECT COUNT(*)::int AS total_users, COALESCE(SUM(total_poras), 0)::int AS all_time_poras FROM users"
    );
    const { rows: dRows } = await this.pool.query(
      "SELECT COALESCE(SUM(poras_count), 0)::int AS today_poras FROM daily_logs WHERE date = $1",
      [today]
    );
    return {
      totalUsers: uRows[0].total_users,
      allTimePoras: uRows[0].all_time_poras,
      todayPoras: dRows[0].today_poras
    };
  }

  async createTeam(telegramId, name) {
    const id = generateTeamCode();
    await this.pool.query(
      "INSERT INTO teams (id, name, creator_id) VALUES ($1, $2, $3)",
      [id, String(name || "Qur'on Jamoasi").trim().slice(0, 48), String(telegramId)]
    );
    await this.pool.query(
      "INSERT INTO team_members (team_id, telegram_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [id, String(telegramId)]
    );
    return this.getTeamDetails(id);
  }

  async joinTeam(telegramId, teamCode) {
    const id = String(teamCode || "").trim().toUpperCase();
    const { rows } = await this.pool.query("SELECT id FROM teams WHERE id = $1", [id]);
    if (!rows[0]) return null;
    await this.pool.query(
      "INSERT INTO team_members (team_id, telegram_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [id, String(telegramId)]
    );
    return this.getTeamDetails(id);
  }

  async getUserTeams(telegramId) {
    const { rows } = await this.pool.query(
      "SELECT team_id FROM team_members WHERE telegram_id = $1 ORDER BY joined_at DESC",
      [String(telegramId)]
    );
    const results = [];
    for (const r of rows) {
      const details = await this.getTeamDetails(r.team_id);
      if (details) results.push(details);
    }
    return results;
  }

  async getTeamDetails(teamId) {
    const { rows: tRows } = await this.pool.query("SELECT * FROM teams WHERE id = $1", [teamId]);
    if (!tRows[0]) return null;
    const t = tRows[0];

    const { rows: mRows } = await this.pool.query(
      `SELECT u.telegram_id, u.display_name, u.total_poras, u.streak
       FROM team_members tm
       JOIN users u ON u.telegram_id = tm.telegram_id
       WHERE tm.team_id = $1
       ORDER BY u.total_poras DESC`,
      [teamId]
    );

    const { rows: jRows } = await this.pool.query("SELECT * FROM team_juzs WHERE team_id = $1", [teamId]);
    const jMap = new Map(jRows.map((j) => [j.juz_number, j]));

    const juzs = Array.from({ length: 30 }, (_, idx) => {
      const num = idx + 1;
      const entry = jMap.get(num);
      return {
        juzNumber: num,
        claimedBy: entry?.claimed_by || null,
        claimedName: entry?.claimed_name || null,
        status: entry?.status || "open"
      };
    });

    return {
      id: t.id,
      name: t.name,
      creatorId: t.creator_id,
      khatmRound: t.khatm_round,
      createdAt: t.created_at,
      memberCount: mRows.length,
      members: mRows.map((m) => ({
        telegramId: m.telegram_id,
        displayName: m.display_name || "Ishtirokchi",
        totalPoras: m.total_poras || 0,
        streak: m.streak || 0
      })),
      juzs,
      completedCount: juzs.filter((j) => j.status === "done").length
    };
  }

  async updateTeamJuz(teamId, juzNumber, user, action) {
    const { rows: tRows } = await this.pool.query("SELECT * FROM teams WHERE id = $1", [teamId]);
    if (!tRows[0]) return null;
    const team = tRows[0];
    const num = Math.max(1, Math.min(30, Number(juzNumber)));
    const actorName = user.displayName || "Ishtirokchi";

    await this.pool.query(
      "INSERT INTO team_members (team_id, telegram_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [teamId, user.telegramId]
    );

    if (action === "release") {
      await this.pool.query(
        "DELETE FROM team_juzs WHERE team_id = $1 AND juz_number = $2 AND (claimed_by = $3 OR $3 = $4)",
        [teamId, num, user.telegramId, team.creator_id]
      );
    } else if (action === "done") {
      await this.pool.query(
        `INSERT INTO team_juzs (team_id, juz_number, claimed_by, claimed_name, status, updated_at)
         VALUES ($1, $2, $3, $4, 'done', NOW())
         ON CONFLICT (team_id, juz_number) DO UPDATE SET
           claimed_by = $3, claimed_name = $4, status = 'done', updated_at = NOW()`,
        [teamId, num, user.telegramId, actorName]
      );
    } else {
      await this.pool.query(
        `INSERT INTO team_juzs (team_id, juz_number, claimed_by, claimed_name, status, updated_at)
         VALUES ($1, $2, $3, $4, 'reading', NOW())
         ON CONFLICT (team_id, juz_number) DO UPDATE SET
           claimed_by = CASE WHEN team_juzs.status = 'open' OR team_juzs.claimed_by = $3 THEN $3 ELSE team_juzs.claimed_by END,
           claimed_name = CASE WHEN team_juzs.status = 'open' OR team_juzs.claimed_by = $3 THEN $4 ELSE team_juzs.claimed_name END,
           status = CASE WHEN team_juzs.status = 'open' OR team_juzs.claimed_by = $3 THEN 'reading' ELSE team_juzs.status END,
           updated_at = NOW()`,
        [teamId, num, user.telegramId, actorName]
      );
    }

    const { rows: doneRows } = await this.pool.query(
      "SELECT COUNT(*)::int AS cnt FROM team_juzs WHERE team_id = $1 AND status = 'done'",
      [teamId]
    );
    if (doneRows[0].cnt >= 30) {
      await this.pool.query("UPDATE teams SET khatm_round = khatm_round + 1 WHERE id = $1", [teamId]);
      await this.pool.query("DELETE FROM team_juzs WHERE team_id = $1", [teamId]);
    }

    return this.getTeamDetails(teamId);
  }
}

export async function createDatabase() {
  const dbUrl = (process.env.DATABASE_URL || "").trim();
  const db = dbUrl ? new PostgresDB(dbUrl) : new LocalJsonDB();
  await db.init();
  console.log(`[DB] Initialized in ${db.mode} mode (real users only)`);
  return db;
}
