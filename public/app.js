// Qur'on Marafoni — Real-User Pora Marathon, Evolving Desert-to-Palace Scene,
// Oath Confirmation, Dark Quran Index (1-rasm) & Tajweed Madinah Mushaf Reader (2-rasm)

const tg = window.Telegram?.WebApp || null;
if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor("#fffdf9");
    tg.setBackgroundColor("#f7f4ec");
  } catch {
    // ignore
  }
}

function getDemoUserId() {
  let id = localStorage.getItem("qm_demo_uid");
  if (!id) {
    id = "demo_user_1";
    localStorage.setItem("qm_demo_uid", id);
  }
  return id;
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  if (tg?.initData) headers["X-Telegram-Init-Data"] = tg.initData;
  else headers["X-Demo-User-Id"] = getDemoUserId();

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Server bilan aloqa xatoligi");
  return data;
}

function haptic(type = "light") {
  try {
    if (tg?.HapticFeedback) {
      if (type === "success") tg.HapticFeedback.notificationOccurred("success");
      else tg.HapticFeedback.impactOccurred(type);
    } else if (navigator.vibrate) {
      navigator.vibrate(14);
    }
  } catch {
    // ignore
  }
}

const state = {
  user: null,
  todayLog: null,
  stage: null,
  globalStats: null,
  botUsername: "quronmarafon_bot",
  meta: null,
  activeTab: "quron",
  activeSubTab: "marathon",
  lbPeriod: "weekly",
  selectedPoras: new Set(),
  weeklyReport: null,
  // Quran Reader Overlay state
  qiTab: "sura",
  qiQuery: "",
  mushafPage: 1,
  mushafData: null,
  mushafCache: new Map()
};

const $ = (id) => document.getElementById(id);

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

function openModal(html) {
  $("modalBody").innerHTML = html;
  $("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  $("modalOverlay").classList.add("hidden");
}

$("modalOverlay").addEventListener("click", (e) => {
  if (e.target === $("modalOverlay")) closeModal();
});

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toArabicIndic(num) {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

// ==================== EVOLVING LIVING WORLD SVG (SAHRO -> MAYSA -> GULLAR -> ANHOR -> QASRLAR) ====================
function renderLivingWorldSvg(level) {
  const lvl = Number(level || 0);

  // Sky gradient evolves from soft warm desert sky -> spring daylight -> golden sunset -> radiant paradise sky
  const skies = [
    ["#F9F6EE", "#EFE7D6"], // 0: Sahro
    ["#F2FBF7", "#D9F4E5"], // 1: Maysa
    ["#EEFBF7", "#CFF2E3"], // 2: Gullar
    ["#E8F8FB", "#C7EFE3"], // 3: Bog' va anhor
    ["#E6F4FD", "#D8F0E8"], // 4: Gumbazli ayvon
    ["#E8EEFF", "#FBEED7"], // 5: Nurli qasrlar
    ["#182A5A", "#354F8C"], // 6: Jannat shahri (starry golden twilight)
    ["#122452", "#28587A"]  // 7: Xatm Toji · Jannat bog'i
  ];
  const [skyTop, skyBot] = skies[Math.min(lvl, 7)];

  // Hill colors: dry sand at level 0 -> lush greens from level 1+
  const backHill = lvl === 0 ? "#EADFC9" : lvl >= 6 ? "#2C7D60" : "#8ED396";
  const midHill = lvl === 0 ? "#E0D3B8" : lvl >= 6 ? "#1E664E" : "#5CB874";
  const frontHill = lvl === 0 ? "#D6C5A4" : lvl >= 6 ? "#17523F" : "#3E9C5C";

  // Stars & Crescent Moon (Level 6+)
  const starsAndMoon = lvl >= 6 ? `
    <g class="world-twinkle">
      <circle cx="54" cy="36" r="2.2" fill="#FFE89E"/>
      <circle cx="115" cy="24" r="1.8" fill="#FFFFFF"/>
      <circle cx="180" cy="40" r="2" fill="#FFE89E"/>
      <circle cx="290" cy="28" r="2.3" fill="#FFE89E"/>
      <circle cx="348" cy="48" r="1.8" fill="#FFFFFF"/>
      <circle cx="78" cy="68" r="1.5" fill="#FFFFFF"/>
      <circle cx="325" cy="82" r="1.6" fill="#FFE89E"/>
    </g>
    <path d="M342 36 A16 16 0 1 0 358 56 A12 12 0 1 1 342 36 Z" fill="#FFE28A"/>
  ` : "";

  // Golden Sun Halo (Level 7 Xatm Crown!)
  const paradiseHalo = lvl >= 7 ? `
    <radialGradient id="khatmAura" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#FFE484" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFE484" stop-opacity="0"/>
    </radialGradient>
    <rect width="400" height="300" fill="url(#khatmAura)"/>
  ` : "";

  // Level 5+ Majestic Islamic Palaces (Nurli Qasrlar)
  const palaces = lvl >= 5 ? `
    <g opacity="0.96">
      <!-- Left Palace -->
      <rect x="24" y="138" width="52" height="58" rx="3" fill="${lvl >= 6 ? "#FDF3D7" : "#FFFFFF"}" stroke="#D9C38C" stroke-width="1"/>
      <path d="M24 138 Q50 104 76 138 Z" fill="${lvl >= 6 ? "#F4C553" : "#E8C670"}"/>
      <rect x="49" y="96" width="2" height="12" fill="#D4A339"/>
      <circle cx="50" cy="95" r="3" fill="#F4C553"/>
      <!-- Left Minaret -->
      <rect x="13" y="114" width="9" height="82" fill="${lvl >= 6 ? "#F9ECC6" : "#F8F9FA"}" stroke="#D9C38C" stroke-width="0.8"/>
      <path d="M13 114 Q17.5 100 22 114 Z" fill="#E8C670"/>
      <!-- Glowing palace windows -->
      <path d="M35 168 Q40 158 45 168 L45 182 L35 182 Z" fill="${lvl >= 6 ? "#FBBF24" : "#243B8A"}" opacity="0.8"/>
      <path d="M55 168 Q60 158 65 168 L65 182 L55 182 Z" fill="${lvl >= 6 ? "#FBBF24" : "#243B8A"}" opacity="0.8"/>

      <!-- Right Grand Palace -->
      <rect x="318" y="128" width="64" height="68" rx="3" fill="${lvl >= 6 ? "#FDF3D7" : "#FFFFFF"}" stroke="#D9C38C" stroke-width="1"/>
      <path d="M318 128 Q350 88 382 128 Z" fill="${lvl >= 6 ? "#F4C553" : "#1F9D93"}"/>
      <rect x="349" y="80" width="2" height="12" fill="#D4A339"/>
      <circle cx="350" cy="79" r="3.2" fill="#F4C553"/>
      <!-- Right Minaret -->
      <rect x="383" y="106" width="9" height="90" fill="${lvl >= 6 ? "#F9ECC6" : "#F8F9FA"}" stroke="#D9C38C" stroke-width="0.8"/>
      <path d="M383 106 Q387.5 92 392 106 Z" fill="#E8C670"/>
      <path d="M332 162 Q338 150 344 162 L344 178 L332 178 Z" fill="${lvl >= 6 ? "#FBBF24" : "#243B8A"}" opacity="0.8"/>
      <path d="M356 162 Q362 150 368 162 L368 178 L356 178 Z" fill="${lvl >= 6 ? "#FBBF24" : "#243B8A"}" opacity="0.8"/>
    </g>
  ` : "";

  // Level 4+ White Marble Pavilion (Gumbazli Ayvon)
  const pavilion = lvl >= 4 && lvl < 5 ? `
    <g>
      <rect x="305" y="156" width="56" height="44" rx="4" fill="#FFFFFF" stroke="#D7E2EC" stroke-width="1.2"/>
      <path d="M302 156 Q333 128 364 156 Z" fill="#239A91"/>
      <circle cx="333" cy="134" r="3" fill="#E8C670"/>
      <path d="M324 198 L324 174 Q333 163 342 174 L342 198 Z" fill="#D9EFEA"/>
    </g>
  ` : "";

  // Level 3+ Sparkling River (Anhor) & Lush Trees
  const river = lvl >= 3 ? `
    <path d="M250,206 Q210,224 232,248 T185,300 L228,300 Q268,266 254,242 T278,204 Z"
          fill="${lvl >= 6 ? "#38BDF8" : "#56CFE1"}" opacity="0.82"/>
    <path d="M242,226 Q234,236 242,244" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M215,264 Q205,274 214,284" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2" fill="none" stroke-linecap="round"/>
  ` : "";

  const trees = lvl >= 3 ? `
    <g>
      <!-- Left cypress & fruit trees -->
      <rect x="44" y="196" width="5" height="22" fill="#7C5332"/>
      <ellipse cx="46.5" cy="184" rx="14" ry="20" fill="${lvl >= 6 ? "#15803D" : "#2E8B57"}"/>
      <rect x="82" y="204" width="4" height="16" fill="#7C5332"/>
      <circle cx="84" cy="196" r="12" fill="#3AA664"/>
      <!-- Right trees -->
      <rect x="336" y="198" width="5" height="20" fill="#7C5332"/>
      <ellipse cx="338.5" cy="186" rx="13" ry="18" fill="#257A4B"/>
      <rect x="366" y="206" width="4" height="16" fill="#7C5332"/>
      <circle cx="368" cy="197" r="11" fill="#3AA664"/>
    </g>
  ` : "";

  // Level 1+ Swaying grass blades
  const grass = lvl >= 1 ? `
    <g stroke="${lvl >= 6 ? "#4ADE80" : "#247A42"}" stroke-width="2" stroke-linecap="round" fill="none">
      <path class="world-sway" d="M36 264 Q32 250 28 244 M36 264 Q40 248 45 245"/>
      <path class="world-sway" d="M98 278 Q94 266 90 260 M98 278 Q103 265 108 261"/>
      <path class="world-sway" d="M298 272 Q294 259 290 253 M298 272 Q303 260 307 256"/>
      <path class="world-sway" d="M358 260 Q354 246 350 241 M358 260 Q363 247 368 243"/>
    </g>
  ` : "";

  // Level 2+ Blossoming Flowers!
  const flowers = lvl >= 2 ? `
    <g>
      <g transform="translate(56,256)"><circle r="4.2" fill="#FB7185"/><circle r="1.8" fill="#FEF08A"/></g>
      <g transform="translate(74,274)"><circle r="4" fill="#FACC15"/><circle r="1.6" fill="#EA580C"/></g>
      <g transform="translate(122,262)"><circle r="3.8" fill="#F472B6"/><circle r="1.5" fill="#FFFBEB"/></g>
      <g transform="translate(154,284)"><circle r="4.2" fill="#FFFFFF"/><circle r="1.8" fill="#F59E0B"/></g>
      <g transform="translate(278,258)"><circle r="4.2" fill="#FB7185"/><circle r="1.8" fill="#FEF08A"/></g>
      <g transform="translate(318,280)"><circle r="4" fill="#C084FC"/><circle r="1.6" fill="#FEF08A"/></g>
      <g transform="translate(346,252)"><circle r="4.2" fill="#FACC15"/><circle r="1.7" fill="#EA580C"/></g>
      <g transform="translate(376,274)"><circle r="3.8" fill="#F472B6"/><circle r="1.5" fill="#FFFFFF"/></g>
    </g>
  ` : "";

  // Floating golden light lanterns (Level 7)
  const lanterns = lvl >= 7 ? `
    <g class="world-twinkle">
      <circle cx="96" cy="118" r="4" fill="#FDE047" opacity="0.85"/>
      <circle cx="302" cy="108" r="4.5" fill="#FDE047" opacity="0.85"/>
      <circle cx="152" cy="76" r="3" fill="#FDE047" opacity="0.75"/>
      <circle cx="252" cy="72" r="3.2" fill="#FDE047" opacity="0.75"/>
    </g>
  ` : "";

  return `
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="100%" stop-color="${skyBot}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#skyG)"/>
      ${paradiseHalo}
      ${starsAndMoon}
      ${palaces}
      ${pavilion}
      <!-- Back rolling hill -->
      <path d="M0,196 Q110,164 215,192 T400,180 L400,300 L0,300 Z" fill="${backHill}"/>
      ${trees}
      <!-- Mid rolling hill -->
      <path d="M0,224 Q130,194 250,222 T400,210 L400,300 L0,300 Z" fill="${midHill}"/>
      ${river}
      <!-- Front lush meadow / dune -->
      <path d="M0,254 Q110,234 215,256 T400,246 L400,300 L0,300 Z" fill="${frontHill}"/>
      ${grass}
      ${flowers}
      ${lanterns}
    </svg>
  `;
}

// ==================== TOP BAR & MARATHON STAGE ====================
function renderTopBarAndWorld() {
  if (!state.user || !state.todayLog) return;
  const u = state.user;
  const todayCount = state.todayLog.porasCount || 0;
  const goal = u.dailyGoal || 1;
  const pct = Math.min(100, Math.round((todayCount / goal) * 100));

  $("streakText").textContent = `${u.streak || 0} kun`;
  $("todayCountSmall").textContent = todayCount;
  $("dailyGoalText").textContent = goal;
  $("goalFill").style.width = `${pct}%`;
  $("profileNotifDot").classList.toggle("hidden", todayCount >= goal);

  const stage = state.stage || { level: 0, icon: "🏜️", title: "Sahro", desc: "Ilk porani o'qing!" };
  $("stageBtnIcon").textContent = stage.icon;
  $("stageBtnTitle").textContent = stage.title;
  $("worldStageEmoji").textContent = stage.icon;
  $("worldStageName").textContent = stage.title;

  const doneCount = (u.completedPoras || []).length;
  const khatmLabel = u.khatmCount > 0 ? `${doneCount}/30 · ${u.khatmCount}-xatm` : `${doneCount} / 30 pora`;
  $("worldKhatmTag").textContent = khatmLabel;
  $("worldMotivationText").textContent = stage.desc;
  $("totalPorasBig").textContent = u.totalPoras || 0;

  // Render evolving living world SVG!
  $("livingWorldSvgWrap").innerHTML = renderLivingWorldSvg(stage.level);

  // Next unread pora info
  const nextPoraNum = getNextUnreadPora();
  const juzMeta = state.meta?.juzs?.find((j) => j.juz === nextPoraNum) || { juz: 1, name: "Alif Lam Mim", page: 1, endPage: 21, surah: 1 };
  const startSurah = state.meta?.surahs?.find((s) => s.number === juzMeta.surah);
  $("nextPoraTitle").textContent = `${juzMeta.juz}-pora · ${juzMeta.name}`;
  $("nextPoraSub").textContent = `${juzMeta.page}–${juzMeta.endPage}-betlar · ${startSurah ? startSurah.name + " surasidan" : ""}`;
}

function getNextUnreadPora() {
  const done = new Set(state.user?.completedPoras || []);
  for (let i = 1; i <= 30; i++) {
    if (!done.has(i)) return i;
  }
  return 1;
}

// ==================== OATH CONFIRMATION MODAL (PTICHKALI TASDIQLASH) ====================
function openOathConfirmModal(preselectedPoras = null) {
  const doneSet = new Set(state.user?.completedPoras || []);
  const chosen = new Set(
    Array.isArray(preselectedPoras) && preselectedPoras.length
      ? preselectedPoras.filter((p) => !doneSet.has(p))
      : [getNextUnreadPora()]
  );

  function renderModalContent() {
    const chosenArr = Array.from(chosen).sort((a, b) => a - b);
    const summaryText =
      chosenArr.length > 0
        ? chosenArr.map((p) => `${p}-pora`).join(", ")
        : "Pora tanlanmagan";

    openModal(`
      <h3 style="margin:0 0 4px;">📖 O'qilgan porani tasdiqlash</h3>
      <p class="muted-small" style="margin:0;">Qaysi pora(lar)ni o'qib tugatganingizni tanlang:</p>

      <div class="modal-pora-grid" id="modalPoraGrid">
        ${Array.from({ length: 30 }, (_, i) => {
          const num = i + 1;
          const isDone = doneSet.has(num);
          const isSel = chosen.has(num);
          return `<button type="button" class="modal-pora-chip ${isDone ? "already-done" : isSel ? "selected" : ""}" data-p="${num}" ${isDone ? "disabled" : ""}>${isDone ? "✓" : num}</button>`;
        }).join("")}
      </div>

      <div style="font-size:12.5px; font-weight:700; color:var(--royal); margin-top:4px;">
        Tanlangan: <span id="oathSelectedSummary">${summaryText}</span>
      </div>

      <div class="oath-box">
        <label class="oath-label">
          <input type="checkbox" id="oathCheckbox" class="oath-checkbox" />
          <span class="oath-text">Allohga qasamki, men shu poralarni haqiqatan ham o'qidim</span>
        </label>
        <p class="oath-note">
          Rostgo'ylik — mo'minning sifatidir. Alloh barchamizni ko'rib turibdi.
        </p>
      </div>

      <button class="btn-primary full-width" id="submitOathBtn" type="button" disabled>
        ✅ Tasdiqlayman (${chosenArr.length} pora)
      </button>
    `);

    const checkbox = $("oathCheckbox");
    const submitBtn = $("submitOathBtn");

    function refreshSubmitState() {
      const count = chosen.size;
      submitBtn.textContent = `✅ Tasdiqlayman (${count} pora)`;
      submitBtn.disabled = !checkbox.checked || count === 0;
      $("oathSelectedSummary").textContent =
        count > 0 ? Array.from(chosen).sort((a, b) => a - b).map((p) => `${p}-pora`).join(", ") : "Pora tanlanmagan";
    }

    $("modalPoraGrid").querySelectorAll(".modal-pora-chip:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("light");
        const p = Number(btn.dataset.p);
        if (chosen.has(p)) chosen.delete(p);
        else chosen.add(p);
        btn.classList.toggle("selected", chosen.has(p));
        refreshSubmitState();
      });
    });

    checkbox.addEventListener("change", () => {
      haptic("light");
      refreshSubmitState();
    });

    submitBtn.addEventListener("click", async () => {
      if (!checkbox.checked || chosen.size === 0) return;
      submitBtn.disabled = true;
      submitBtn.textContent = "Saqlanmoqda...";
      try {
        const res = await api("/api/poras/confirm", {
          method: "POST",
          body: JSON.stringify({
            poras: Array.from(chosen).sort((a, b) => a - b),
            oathConfirmed: true
          })
        });
        state.user = res.user;
        state.todayLog = res.todayLog;
        state.stage = res.stage;
        state.selectedPoras.clear();
        closeModal();
        haptic("success");
        renderTopBarAndWorld();
        render30PoraGrid();
        renderMilestonesTab();

        if (res.khatmCompleted) {
          showToast("👑 MASHAALLOH! 30 pora to'liq XATM qilindi! Alloh qabul qilsin!");
        } else if (res.stageUpgraded) {
          showToast(`${res.stage.icon} Yangi bosqich ochildi: ${res.stage.title}!`);
        } else {
          showToast(`✅ ${res.addedCount} pora muvaffaqiyatli qo'shildi!`);
        }
      } catch (err) {
        showToast(err.message);
        refreshSubmitState();
      }
    });
  }

  renderModalContent();
}

// ==================== 30 PORA GRID & MILESTONES ====================
function render30PoraGrid() {
  if (!state.user) return;
  const doneSet = new Set(state.user.completedPoras || []);
  const count = doneSet.size;
  $("personalJuzBadge").textContent = `${count} / 30`;
  $("personalJuzFill").style.width = `${Math.round((count / 30) * 100)}%`;

  const grid = $("personalPoraGrid");
  grid.innerHTML = Array.from({ length: 30 }, (_, i) => {
    const num = i + 1;
    const isDone = doneSet.has(num);
    const isSel = state.selectedPoras.has(num);
    return `
      <button class="juz-cell ${isDone ? "done" : isSel ? "selected" : ""}" data-juz="${num}" type="button">
        <strong>${num}</strong>
        <span>${isDone ? "O'qildi ✓" : isSel ? "Tanlandi" : "pora"}</span>
      </button>
    `;
  }).join("");

  const confirmBtn = $("confirmSelectedPorasBtn");
  confirmBtn.classList.toggle("hidden", state.selectedPoras.size === 0);
  if (state.selectedPoras.size > 0) {
    confirmBtn.textContent = `✅ Tanlangan ${state.selectedPoras.size} ta porani tasdiqlash`;
  }

  grid.querySelectorAll(".juz-cell").forEach((el) => {
    el.addEventListener("click", () => {
      const num = Number(el.dataset.juz);
      if (doneSet.has(num)) {
        // Already completed — offer opening in Mushaf!
        const jMeta = state.meta?.juzs?.find((j) => j.juz === num);
        if (jMeta) openMushafPage(jMeta.page);
        return;
      }
      haptic("light");
      if (state.selectedPoras.has(num)) state.selectedPoras.delete(num);
      else state.selectedPoras.add(num);
      render30PoraGrid();
    });
  });
}

function renderMilestonesTab() {
  if (!state.meta?.stages || !state.user) return;
  const total = state.user.totalPoras || 0;
  const curLevel = state.stage?.level || 0;

  $("milestonesList").innerHTML = state.meta.stages
    .map((s) => {
      const unlocked = total >= s.minPoras;
      const isCurrent = s.level === curLevel;
      return `
        <div class="milestone-card ${unlocked ? "unlocked" : ""} ${isCurrent ? "current" : ""}">
          <div class="milestone-icon">${s.icon}</div>
          <div class="milestone-info">
            <div class="milestone-title">${s.title}</div>
            <div class="milestone-desc">${s.desc}</div>
          </div>
          <div class="milestone-tag">${unlocked ? "✓ Ochildi" : `${s.minPoras} pora`}</div>
        </div>
      `;
    })
    .join("");
}

function openStagesPreviewModal() {
  if (!state.meta?.stages) return;
  const total = state.user?.totalPoras || 0;
  openModal(`
    <h3 style="margin:0 0 4px;">🌿 Bog'ingiz rivojlanish bosqichlari</h3>
    <p class="muted-small" style="margin:0 0 12px;">Hozirgi natijangiz: <strong>${total} pora</strong></p>
    <div class="milestones-list">
      ${state.meta.stages
        .map((s) => {
          const unlocked = total >= s.minPoras;
          return `
            <div class="milestone-card ${unlocked ? "unlocked" : ""}">
              <div class="milestone-icon">${s.icon}</div>
              <div class="milestone-info">
                <div class="milestone-title">${s.title}</div>
                <div class="milestone-desc">${s.desc}</div>
              </div>
              <div class="milestone-tag">${unlocked ? "✓" : `${s.minPoras} pora`}</div>
            </div>
          `;
        })
        .join("")}
    </div>
  `);
}

// ==================== DARK QUR'ON INDEX OVERLAY (EXACT 1-RASM) ====================
function openQuranIndex() {
  $("quranIndexOverlay").classList.remove("hidden");
  renderQuranIndexBody();
}

function closeQuranIndex() {
  $("quranIndexOverlay").classList.add("hidden");
}

function renderQuranIndexBody() {
  if (!state.meta) return;
  const body = $("qiBody");
  const q = state.qiQuery.trim().toLowerCase();

  if (state.qiTab === "sura") {
    // Exact 1st screenshot structure: 1-juz..30-juz divider headers interleaved with surahs!
    const surahs = state.meta.surahs;
    const juzs = state.meta.juzs;

    if (q) {
      // Search mode (supports surah name, number, or page number 1-604)
      const pageNum = Number(q);
      let html = "";
      if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= 604) {
        html += `
          <button class="qi-sura-row" data-open-page="${pageNum}" type="button">
            <div class="qi-sura-num">📖</div>
            <div class="qi-sura-info">
              <div class="qi-sura-name">${pageNum}-betni ochish</div>
              <div class="qi-sura-meta">Madina Mushafi (1–604 bet)</div>
            </div>
            <div class="qi-sura-page">${pageNum}</div>
          </button>
        `;
      }
      const matched = surahs.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.meaning.toLowerCase().includes(q) ||
          String(s.number) === q
      );
      html += matched
        .map(
          (s) => `
          <button class="qi-sura-row" data-open-page="${s.page}" type="button">
            <div class="qi-sura-num">${s.number}</div>
            <div class="qi-sura-info">
              <div class="qi-sura-name">${s.name} (${s.meaning})</div>
              <div class="qi-sura-meta">${s.type} - ${s.ayahs} oyat</div>
            </div>
            <div class="qi-sura-page">${s.page}</div>
          </button>
        `
        )
        .join("");
      body.innerHTML = html || `<p style="padding:24px; color:#9a9aa0; text-align:center;">Hech narsa topilmadi</p>`;
    } else {
      // Group surahs under their Juz dividers (exact 1st screenshot!)
      const items = [];
      let sIdx = 0;
      for (const j of juzs) {
        items.push({ type: "juz", juz: j.juz, page: j.page });
        while (sIdx < surahs.length && surahs[sIdx].juz <= j.juz) {
          // Place surah under the juz where it begins
          const nextJuz = juzs[j.juz];
          if (nextJuz && surahs[sIdx].page >= nextJuz.page) break;
          items.push({ type: "sura", sura: surahs[sIdx] });
          sIdx++;
        }
      }
      while (sIdx < surahs.length) {
        items.push({ type: "sura", sura: surahs[sIdx++] });
      }

      body.innerHTML = items
        .map((it) => {
          if (it.type === "juz") {
            return `
              <div class="qi-juz-divider" data-open-page="${it.page}">
                <span>${it.juz}-juz</span>
                <span>${it.page}</span>
              </div>
            `;
          }
          const s = it.sura;
          return `
            <button class="qi-sura-row" data-open-page="${s.page}" type="button">
              <div class="qi-sura-num">${s.number}</div>
              <div class="qi-sura-info">
                <div class="qi-sura-name">${s.name} (${s.meaning})</div>
                <div class="qi-sura-meta">${s.type} - ${s.ayahs} oyat</div>
              </div>
              <div class="qi-sura-page">${s.page}</div>
            </button>
          `;
        })
        .join("");
    }
  } else if (state.qiTab === "juz") {
    const doneSet = new Set(state.user?.completedPoras || []);
    body.innerHTML = state.meta.juzs
      .map((j) => {
        const s = state.meta.surahs.find((x) => x.number === j.surah);
        const doneMark = doneSet.has(j.juz) ? " · ✓ O'qilgan" : "";
        return `
          <button class="qi-sura-row" data-open-page="${j.page}" type="button">
            <div class="qi-sura-num">${j.juz}</div>
            <div class="qi-sura-info">
              <div class="qi-sura-name">${j.juz}-juz · ${j.name}</div>
              <div class="qi-sura-meta">${s ? s.name : ""} ${j.ayah}-oyatdan · ${j.page}–${j.endPage}-bet${doneMark}</div>
            </div>
            <div class="qi-sura-page">${j.page}</div>
          </button>
        `;
      })
      .join("");
  } else {
    // XATCHO'PLAR (Bookmarks)
    const bookmarks = state.user?.bookmarks || [];
    if (!bookmarks.length) {
      body.innerHTML = `
        <div style="padding:48px 24px; text-align:center; color:#9a9aa0;">
          <div style="font-size:36px; margin-bottom:10px;">🔖</div>
          <div style="font-size:15px; font-weight:700; color:#e5e5ea;">Hali xatcho'plar yo'q</div>
          <p style="font-size:13px; margin-top:6px;">Mushaf o'qiyotganda yuqoridagi 🔖 belgisini bossangiz, o'sha bet bu yerda saqlanadi.</p>
        </div>
      `;
    } else {
      body.innerHTML = bookmarks
        .map(
          (b) => `
          <button class="qi-sura-row" data-open-page="${b.page}" type="button">
            <div class="qi-sura-num">🔖</div>
            <div class="qi-sura-info">
              <div class="qi-sura-name">${escapeHtml(b.surahName)} surasi</div>
              <div class="qi-sura-meta">${b.juz}-juz · ${b.page}-bet</div>
            </div>
            <div class="qi-sura-page">${b.page}</div>
          </button>
        `
        )
        .join("");
    }
  }

  body.querySelectorAll("[data-open-page]").forEach((el) => {
    el.addEventListener("click", () => openMushafPage(Number(el.dataset.openPage)));
  });
}

// ==================== TAJWEED MADINAH MUSHAF PAGE READER (EXACT 2-RASM) ====================
function parseTajweedToHtml(rawText) {
  if (!rawText) return "";
  // AlQuran Cloud tajweed format: [code[:id][arabic_text]]
  // Map rule codes to visual Tajweed colors matching Screenshot 2:
  const ruleClass = (code) => {
    if (code === "g") return "tj-ghunnah"; // Ghunnah (green)
    if (code === "q") return "tj-qalqalah"; // Qalqalah (blue)
    if (code === "m" || code === "o") return "tj-madd-strong"; // Madd wajib/lazim (deep red)
    if (code === "n" || code === "p") return "tj-madd"; // Madd normal/permissible (red)
    if (["f", "i", "c", "a", "w", "u", "d", "b"].includes(code)) return "tj-ikhfa"; // Ikhfa/Idgham/Iqlab (green)
    if (["h", "s", "l"].includes(code)) return "tj-silent"; // Hamzatul wasl / silent / lam shamsiyyah (gray)
    return "";
  };

  // Replace innermost tajweed brackets safely
  return rawText.replace(/\[([a-z])(?::\d+)?\[([^\]]+)\]/g, (_match, code, inner) => {
    const cls = ruleClass(code);
    return cls ? `<span class="${cls}">${escapeHtml(inner)}</span>` : escapeHtml(inner);
  });
}

async function openMushafPage(pageNum) {
  const num = Math.max(1, Math.min(604, Number(pageNum) || 1));
  state.mushafPage = num;
  $("mushafOverlay").classList.remove("hidden");
  $("mushafCtrlPage").textContent = num;
  $("mushafPageNum").textContent = num;
  $("mushafPrevPageBtn").disabled = num <= 1;
  $("mushafNextPageBtn").disabled = num >= 604;

  const textArea = $("mushafTextArea");
  textArea.classList.toggle("tajweed-on", state.user?.tajweedColors !== false);
  textArea.style.fontSize = `${state.user?.mushafFontSize || 25}px`;

  let pageData = state.mushafCache.get(num);
  if (!pageData) {
    textArea.innerHTML = `<div style="text-align:center; padding:60px 0; color:#8b8374; font-family:inherit; font-size:15px;">${num}-bet yuklanmoqda...</div>`;
    try {
      pageData = await api(`/api/quran/page/${num}`);
      state.mushafCache.set(num, pageData);
    } catch {
      textArea.innerHTML = `<div style="text-align:center; padding:60px 0; color:#b91c1c; font-family:inherit; font-size:14px;">Sahifa yuklanmadi. Internetni tekshiring.</div>`;
      return;
    }
  }

  state.mushafData = pageData;
  $("mushafSurahLabel").textContent = `${pageData.primarySurahName} surasi`;
  $("mushafJuzHizbLabel").textContent = `${pageData.juz}-juz, Hizb ${pageData.hizb}`;
  $("mushafFinishPoraBtn").textContent = `✓ ${pageData.juz}-pora tugadi`;

  // Bookmark button active state
  const isBookmarked = (state.user?.bookmarks || []).some((b) => b.page === num);
  $("mushafBookmarkBtn").classList.toggle("bookmarked", isBookmarked);

  // Build authentic Mushaf flow (surah headers + continuous justified ayahs + ornate verse numbers)
  let html = "";
  let prevSurah = null;

  for (const a of pageData.ayahs) {
    if (a.numberInSurah === 1) {
      html += `<div class="mushaf-surah-banner">${escapeHtml(a.surahArabic)}</div>`;
      if (a.surahNumber !== 1 && a.surahNumber !== 9) {
        html += `<div class="mushaf-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
      }
    }
    let cleanText = a.text;
    // Strip leading Bismillah from Ayah 1 of non-Fatiha/non-Tawbah surahs since we render it centered above
    if (a.numberInSurah === 1 && a.surahNumber !== 1 && a.surahNumber !== 9) {
      cleanText = cleanText.replace(/^بِسْمِ\s+.*?ٱلرَّحِيمِ\s*/u, "").replace(/^بِسۡمِ\s+.*?ٱلرَّحِیمِ\s*/u, "");
    }
    html += `${parseTajweedToHtml(cleanText)} <span class="ayah-end-badge">${toArabicIndic(a.numberInSurah)}</span> `;
    prevSurah = a.surahNumber;
  }

  textArea.innerHTML = html;
  $("mushafPaper").scrollTop = 0;

  // Save lastPage silently
  api("/api/settings", { method: "PATCH", body: JSON.stringify({ lastPage: num }) })
    .then((res) => { if (res.user) state.user = res.user; })
    .catch(() => {});

  // Prefetch next page for instant page turns!
  if (num < 604 && !state.mushafCache.has(num + 1)) {
    api(`/api/quran/page/${num + 1}`).then((d) => state.mushafCache.set(num + 1, d)).catch(() => {});
  }
}

function closeMushafPage() {
  $("mushafOverlay").classList.add("hidden");
  renderQuranIndexBody();
}

function openJumpPageModal() {
  openModal(`
    <h3 style="margin:0 0 4px;">📖 Betga o'tish</h3>
    <p class="muted-small" style="margin:0;">Madina Mushafidan 1 dan 604 gacha istalgan bet raqamini kiriting:</p>
    <input type="number" id="jumpPageInput" class="modal-input" min="1" max="604" value="${state.mushafPage || state.user?.lastPage || 1}" />
    <button class="btn-primary full-width" id="submitJumpPageBtn">Betni ochish</button>
  `);
  $("submitJumpPageBtn").addEventListener("click", () => {
    const p = Math.max(1, Math.min(604, Number($("jumpPageInput").value) || 1));
    closeModal();
    openMushafPage(p);
  });
}

// ==================== REYTING (REAL ONLINE PARTICIPANTS ONLY) ====================
async function loadLeaderboard(period = state.lbPeriod) {
  state.lbPeriod = period;
  const data = await api(`/api/leaderboard?period=${period}`);

  if (data.me) {
    $("myRankValue").textContent = `${data.me.rank}-o'rin`;
    $("myRankSub").textContent = `eng faol ${data.me.topPercent}% qatorida · ${data.totalParticipants} real ishtirokchi`;
    $("myRankScore").textContent = data.me.score;
  }

  const top3 = data.top.slice(0, 3);
  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3;
  const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };

  $("podiumRow").innerHTML = podiumOrder
    .map(
      (u) => `
      <div class="podium-card ${u.rank === 1 ? "first" : ""}">
        <div class="podium-medal">${medals[u.rank] || ""}</div>
        <div class="podium-avatar">${(u.displayName || "I")[0].toUpperCase()}</div>
        <div class="podium-name">${escapeHtml(u.displayName || "Ishtirokchi")}</div>
        <div class="podium-score">${u.score} pora</div>
      </div>
    `
    )
    .join("");

  $("leaderboardList").innerHTML =
    data.top
      .map(
        (u) => `
      <div class="lb-row ${u.telegramId === state.user?.telegramId ? "me" : ""}">
        <div class="lb-rank">${u.rank}</div>
        <div class="lb-avatar">${(u.displayName || "I")[0].toUpperCase()}</div>
        <div class="lb-info">
          <div class="lb-name">${escapeHtml(u.displayName || "Ishtirokchi")} ${u.telegramId === state.user?.telegramId ? "(Siz)" : ""}</div>
          <div class="lb-streak">${u.stageIcon} ${escapeHtml(u.stageTitle)} · 🔥 ${u.streak} kun</div>
        </div>
        <div class="lb-score">${u.score} pora</div>
      </div>
    `
      )
      .join("") || `<p class="muted-small" style="padding:14px; text-align:center;">Hali real ishtirokchilar yo'q. Birinchi bo'lib pora o'qing!</p>`;
}

// ==================== KUNLIK ====================
const ROUTINE_ICONS = { sunrise: "🌅", heart: "💚", moon: "🌙", sparkles: "✨", shield: "🛡️", sun: "🕌" };

async function loadDailyTab() {
  const data = await api("/api/daily");
  const rep = data.weeklyReport;
  state.weeklyReport = rep;

  if (rep) {
    $("repWeekRange").textContent = rep.weekRange;
    $("repRank").textContent = `${rep.rank}-o'rin`;
    $("repPercent").textContent = `eng faol ${rep.topPercent}% qatorida`;
    $("repWeekPoras").textContent = `${rep.weekPoras} pora`;
    $("repStageText").textContent = `${rep.stageIcon} ${rep.stageTitle} · ${rep.currentKhatmPoras}/30`;
    $("repBotHandle").textContent = `@${state.botUsername}`;
    $("weeklyTotalsText").textContent = `${rep.weekPoras} pora · Jami ${rep.totalPoras}`;
  }

  const last7 = data.history.slice(-7);
  const dayNames = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
  $("weekStrip").innerHTML = last7
    .map((h) => {
      const dt = new Date(`${h.date}T12:00:00Z`);
      const cls = h.goalMet ? "goal" : h.porasCount > 0 ? "active" : "";
      return `
        <div class="day-pill ${cls}">
          <div class="day-name">${dayNames[dt.getUTCDay()]}</div>
          <div class="day-mark">${h.goalMet ? "✓" : h.porasCount > 0 ? "•" : ""}</div>
          <div class="day-cnt">${h.porasCount}p</div>
        </div>
      `;
    })
    .join("");

  $("dailyRoutinesList").innerHTML = data.routines
    .map(
      (r) => `
      <button class="routine-card" data-page="${r.page}" type="button">
        <div class="routine-icon">${ROUTINE_ICONS[r.icon] || "📖"}</div>
        <div class="routine-info">
          <div class="routine-time">${r.time}</div>
          <div class="routine-title">${r.title}</div>
          <div class="routine-sub">${r.subtitle}</div>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2"><path d="M9 18l6-6-6-6"/></svg>
      </button>
    `
    )
    .join("");

  $("dailyRoutinesList").querySelectorAll(".routine-card").forEach((btn) => {
    btn.addEventListener("click", () => openMushafPage(Number(btn.dataset.page)));
  });
}

// ==================== JAMOA ====================
async function loadTeamsTab() {
  const data = await api("/api/teams");
  $("globalTodayPoras").textContent = (data.globalStats.todayPoras || 0).toLocaleString("ru-RU");
  $("globalUsersCount").textContent = (data.globalStats.totalUsers || 0).toLocaleString("ru-RU");

  const container = $("teamsContainer");
  if (!data.teams.length) {
    container.innerHTML = `
      <div class="card" style="text-align:center; padding:26px 16px;">
        <div style="font-size:34px; margin-bottom:8px;">🕌</div>
        <h4 style="margin:0 0 6px;">Hali jamoangiz yo'q</h4>
        <p class="muted-small" style="margin:0;">Oila a'zolaringiz yoki do'stlaringiz bilan birgalikda 30 pora Xatm qilish uchun jamoa oching!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = data.teams
    .map((t) => {
      const pct = Math.round((t.completedCount / 30) * 100);
      return `
        <div class="card team-card">
          <div class="team-header">
            <div>
              <div class="team-title">${escapeHtml(t.name)}</div>
              <div class="team-meta">${t.memberCount} a'zo · ${t.khatmRound}-xatm · ${t.completedCount}/30 pora</div>
            </div>
            <button class="team-code-pill copy-team-btn" data-code="${t.id}" type="button">Kod: ${t.id}</button>
          </div>
          <div class="goal-track big"><div class="goal-fill" style="width:${pct}%"></div></div>
          <div class="juz-legend">
            <span><i class="legend-dot open"></i>Bo'sh</span>
            <span><i class="legend-dot reading"></i>O'qilmoqda</span>
            <span><i class="legend-dot done"></i>Tugadi</span>
          </div>
          <div class="juz-grid">
            ${t.juzs
              .map((j) => {
                const label =
                  j.status === "done"
                    ? "Tugadi ✓"
                    : j.status === "reading"
                    ? escapeHtml((j.claimedName || "").slice(0, 7))
                    : "bo'sh";
                return `
                  <button class="juz-cell ${j.status}" data-team="${t.id}" data-juz="${j.juzNumber}" data-status="${j.status}" data-owner="${j.claimedBy || ""}" type="button">
                    <strong>${j.juzNumber}</strong>
                    <span>${label}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
          <button class="btn-outline full-width share-team-btn" data-code="${t.id}" data-name="${escapeHtml(t.name)}" type="button">
            📤 Jamoaga do'stlarni taklif qilish
          </button>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".copy-team-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigator.clipboard?.writeText(btn.dataset.code);
      showToast(`Jamoa kodi nusxalandi: ${btn.dataset.code}`);
    });
  });

  container.querySelectorAll(".share-team-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      shareToTelegram(
        `https://t.me/${state.botUsername}?start=team_${btn.dataset.code}`,
        `Keling, "${btn.dataset.name}" jamoasida birgalikda Qur'on xatm qilamiz!`
      );
    });
  });

  container.querySelectorAll(".juz-cell").forEach((btn) => {
    btn.addEventListener("click", () => {
      const teamId = btn.dataset.team;
      const juzNum = Number(btn.dataset.juz);
      const status = btn.dataset.status;
      const isMine = btn.dataset.owner === state.user?.telegramId;

      openModal(`
        <h3 style="margin:0 0 6px;">${juzNum}-pora (juz) holati</h3>
        <div class="oath-box" id="teamOathWrap" style="display:${status === "done" ? "none" : "block"}">
          <label class="oath-label">
            <input type="checkbox" id="teamOathCheck" class="oath-checkbox" />
            <span class="oath-text">Allohga qasamki, men bu porani haqiqatan ham o'qidim</span>
          </label>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${status !== "reading" ? `<button class="btn-primary full-width" id="juzClaimBtn">📖 Men o'qiyman (band qilish)</button>` : ""}
          ${status !== "done" ? `<button class="btn-primary full-width" style="background:var(--teal)" id="juzDoneBtn" disabled>✅ O'qib tugatdim</button>` : ""}
          ${status !== "open" && isMine ? `<button class="btn-outline full-width" id="juzReleaseBtn">↩️ Bo'shatish</button>` : ""}
        </div>
      `);

      $("teamOathCheck")?.addEventListener("change", (e) => {
        if ($("juzDoneBtn")) $("juzDoneBtn").disabled = !e.target.checked;
      });
      $("juzClaimBtn")?.addEventListener("click", () => updateTeamJuz(teamId, juzNum, "claim"));
      $("juzDoneBtn")?.addEventListener("click", () => updateTeamJuz(teamId, juzNum, "done"));
      $("juzReleaseBtn")?.addEventListener("click", () => updateTeamJuz(teamId, juzNum, "release"));
    });
  });
}

async function updateTeamJuz(teamId, juzNumber, action) {
  haptic("light");
  closeModal();
  await api(`/api/teams/${teamId}/juz`, {
    method: "POST",
    body: JSON.stringify({ juzNumber, action })
  });
  showToast(action === "done" ? `✅ ${juzNumber}-pora tugatildi!` : action === "release" ? `${juzNumber}-pora bo'shatildi` : `📖 ${juzNumber}-pora sizga biriktirildi`);
  loadTeamsTab();
}

// ==================== PROFIL ====================
function renderProfileTab() {
  const u = state.user;
  if (!u) return;

  const shownName = u.displayName || "Ishtirokchi";
  $("profileAvatar").textContent = shownName[0].toUpperCase();
  $("profileName").textContent = shownName;
  $("profileSubtitle").textContent = `${state.stage?.icon || "🏜️"} ${state.stage?.title || "Sahro"} · ${u.totalPoras || 0} pora`;

  $("statTotalPoras").textContent = `${u.totalPoras || 0} pora`;
  $("statStreak").textContent = `${u.streak || 0} kun`;
  $("statKhatms").textContent = `${u.khatmCount || 0} marta`;
  $("statStage").textContent = `${state.stage?.icon || "🏜️"} ${state.stage?.title || "Sahro"}`;

  $("goalLabelHint").textContent = `${u.dailyGoal} pora / kun`;
  $("goalPresets").querySelectorAll(".preset-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.goal) === Number(u.dailyGoal));
  });

  $("toggleTajweed").checked = u.tajweedColors !== false;
  $("mushafSizeRange").value = u.mushafFontSize || 25;
  $("mushafSizeVal").textContent = u.mushafFontSize || 25;
  $("toggleReminder").checked = u.reminderEnabled !== false;
  $("reminderTimeSelect").value = u.reminderTime || "06:00";

  if (state.meta?.reciters) {
    const sel = $("reciterSelect");
    if (!sel.options.length) {
      sel.innerHTML = state.meta.reciters.map((r) => `<option value="${r.id}">${r.name}</option>`).join("");
    }
    sel.value = u.reciter || "ar.alafasy";
  }

  $("refCountBadge").textContent = `${u.referralCount || 0} nafar`;
  $("refLinkInput").value = `https://t.me/${state.botUsername}?start=ref_${u.telegramId}`;
}

async function saveSetting(patch) {
  const res = await api("/api/settings", { method: "PATCH", body: JSON.stringify(patch) });
  state.user = res.user;
  renderTopBarAndWorld();
  renderProfileTab();
}

// ==================== NAVIGATION ====================
function switchMainTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll(".tab-view").forEach((el) => el.classList.toggle("active", el.id === `tab-${tab}`));
  document.querySelectorAll("#bottomNav .nav-item").forEach((el) => el.classList.toggle("active", el.dataset.tab === tab));

  if (tab === "reyting") loadLeaderboard(state.lbPeriod);
  if (tab === "kunlik") loadDailyTab();
  if (tab === "jamoa") loadTeamsTab();
  if (tab === "profil") renderProfileTab();
}

function switchSubTab(sub) {
  state.activeSubTab = sub;
  document.querySelectorAll("#tab-quron .sub-view").forEach((el) => el.classList.toggle("active", el.id === `sub-${sub}`));
  document.querySelectorAll("#quranSubTabs .pill-btn").forEach((el) => el.classList.toggle("active", el.dataset.sub === sub));

  if (sub === "poras") render30PoraGrid();
  if (sub === "milestones") renderMilestonesTab();
}

function shareToTelegram(url, text) {
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  if (tg?.openTelegramLink) tg.openTelegramLink(shareUrl);
  else window.open(shareUrl, "_blank");
}

// ==================== EVENT LISTENERS ====================
function bindEvents() {
  document.querySelectorAll("#bottomNav .nav-item").forEach((btn) => {
    btn.addEventListener("click", () => { haptic("light"); switchMainTab(btn.dataset.tab); });
  });

  document.querySelectorAll("#quranSubTabs .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => { haptic("light"); switchSubTab(btn.dataset.sub); });
  });

  // "Ilovada o'qish" button (opens Dark SURA | JUZ | XATCHO'PLAR index!)
  $("openQuranReaderBtn").addEventListener("click", () => { haptic("light"); openQuranIndex(); });
  $("openStagesBtn").addEventListener("click", () => { haptic("light"); openStagesPreviewModal(); });

  $("openNextPoraMushafBtn").addEventListener("click", () => {
    const nextPora = getNextUnreadPora();
    const jMeta = state.meta?.juzs?.find((j) => j.juz === nextPora);
    openMushafPage(jMeta ? jMeta.page : 1);
  });

  // Main Ornate Circle -> opens Oath Confirmation Modal!
  $("confirmPoraCircleBtn").addEventListener("click", () => {
    haptic("light");
    openOathConfirmModal();
  });

  $("confirmSelectedPorasBtn").addEventListener("click", () => {
    if (!state.selectedPoras.size) return;
    openOathConfirmModal(Array.from(state.selectedPoras));
  });

  // Dark Quran Index controls
  $("closeQuranIndexBtn").addEventListener("click", closeQuranIndex);
  $("qiResumeLastBtn").addEventListener("click", () => openMushafPage(state.user?.lastPage || 1));
  $("qiSearchToggleBtn").addEventListener("click", () => {
    $("qiSearchWrap").classList.toggle("hidden");
    if (!$("qiSearchWrap").classList.contains("hidden")) $("qiSearchInput").focus();
  });
  $("qiSearchInput").addEventListener("input", (e) => {
    state.qiQuery = e.target.value;
    renderQuranIndexBody();
  });
  $("qiJumpPageBtn").addEventListener("click", openJumpPageModal);

  document.querySelectorAll("#qiTabs .qi-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#qiTabs .qi-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.qiTab = btn.dataset.qitab;
      renderQuranIndexBody();
    });
  });

  // Mushaf Page Reader controls
  $("mushafBackBtn").addEventListener("click", closeMushafPage);
  $("mushafJumpBtn").addEventListener("click", openJumpPageModal);
  $("mushafNextPageBtn").addEventListener("click", () => {
    if (state.mushafPage < 604) openMushafPage(state.mushafPage + 1);
  });
  $("mushafPrevPageBtn").addEventListener("click", () => {
    if (state.mushafPage > 1) openMushafPage(state.mushafPage - 1);
  });

  $("mushafBookmarkBtn").addEventListener("click", async () => {
    if (!state.mushafData) return;
    haptic("light");
    const res = await api("/api/bookmarks/toggle", {
      method: "POST",
      body: JSON.stringify({
        page: state.mushafData.page,
        surahName: state.mushafData.primarySurahName,
        juz: state.mushafData.juz
      })
    });
    state.user = res.user;
    $("mushafBookmarkBtn").classList.toggle("bookmarked", res.added);
    showToast(res.added ? "🔖 Xatcho'pga saqlandi" : "Xatcho'pdan olib tashlandi");
  });

  $("mushafFinishPoraBtn").addEventListener("click", () => {
    const juz = state.mushafData?.juz || getNextUnreadPora();
    openOathConfirmModal([juz]);
  });

  // Touch swipe for natural RTL Mushaf page turning
  let touchStartX = 0;
  $("mushafPaper").addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  $("mushafPaper").addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 55) {
      // RTL book: swipe left-to-right advances to next page, right-to-left goes back
      if (dx > 0 && state.mushafPage < 604) openMushafPage(state.mushafPage + 1);
      else if (dx < 0 && state.mushafPage > 1) openMushafPage(state.mushafPage - 1);
    }
  }, { passive: true });

  // Leaderboard period pills
  document.querySelectorAll("#leaderboardPeriodTabs .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#leaderboardPeriodTabs .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadLeaderboard(btn.dataset.period);
    });
  });

  // Weekly report actions
  $("downloadCardBtn").addEventListener("click", async () => {
    const headers = tg?.initData ? { "X-Telegram-Init-Data": tg.initData } : { "X-Demo-User-Id": getDemoUserId() };
    try {
      const res = await fetch("/api/report/card.png", { headers });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "quron-marafoni-hisobot.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("🖼 Hisobot rasmi yuklab olindi!");
    } catch {
      showToast("Rasmni yuklab bo'lmadi");
    }
  });

  $("shareWeeklyBtn").addEventListener("click", () => {
    const rep = state.weeklyReport;
    const link = `https://t.me/${state.botUsername}?start=ref_${state.user.telegramId}`;
    const text = rep
      ? `Men Qur'on Marafonida bu hafta ${rep.weekPoras} pora o'qib ${rep.rank}-o'rinni oldim! Siz ham qo'shiling:`
      : "Keling, birgalikda Qur'on Marafonida poralab Xatm qilamiz!";
    api("/api/report/send-to-telegram", { method: "POST" }).catch(() => {});
    shareToTelegram(link, text);
  });

  // Team modals
  $("openCreateTeamBtn").addEventListener("click", () => {
    openModal(`
      <h3 style="margin:0 0 4px;">Yangi Xatm jamoasi ochish</h3>
      <p class="muted-small" style="margin:0;">Oila yoki do'stlaringiz uchun jamoa nomini yozing</p>
      <input type="text" id="newTeamNameInput" class="modal-input" placeholder="Masalan: Oila xatmi" maxlength="48" />
      <button class="btn-primary full-width" id="submitCreateTeamBtn">Jamoa yaratish</button>
    `);
    $("submitCreateTeamBtn").addEventListener("click", async () => {
      const name = $("newTeamNameInput").value.trim();
      if (!name) return showToast("Jamoa nomini kiriting");
      await api("/api/teams", { method: "POST", body: JSON.stringify({ name }) });
      closeModal();
      showToast("🎉 Jamoa muvaffaqiyatli yaratildi!");
      loadTeamsTab();
    });
  });

  $("openJoinTeamBtn").addEventListener("click", () => {
    openModal(`
      <h3 style="margin:0 0 4px;">Kod orqali jamoaga kirish</h3>
      <p class="muted-small" style="margin:0;">Do'stingiz yuborgan 6 xonali jamoa kodini kiriting</p>
      <input type="text" id="joinTeamCodeInput" class="modal-input" placeholder="Masalan: AB12CD" maxlength="12" style="text-transform:uppercase" />
      <button class="btn-primary full-width" id="submitJoinTeamBtn">Qo'shilish</button>
    `);
    $("submitJoinTeamBtn").addEventListener("click", async () => {
      const code = $("joinTeamCodeInput").value.trim().toUpperCase();
      if (!code) return showToast("Jamoa kodini kiriting");
      try {
        await api("/api/teams/join", { method: "POST", body: JSON.stringify({ code }) });
        closeModal();
        showToast("✅ Jamoaga qo'shildingiz!");
        loadTeamsTab();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  // Profile settings
  $("editNameBtn").addEventListener("click", () => {
    openModal(`
      <h3 style="margin:0 0 4px;">✏️ Ismni o'zgartirish</h3>
      <p class="muted-small" style="margin:0;">Reyting va jamoada ko'rinadigan ismingizni kiriting:</p>
      <input type="text" id="editDisplayNameInput" class="modal-input" maxlength="32" value="${escapeHtml(state.user?.displayName || "")}" placeholder="Ismingiz..." />
      <button class="btn-primary full-width" id="saveDisplayNameBtn">Saqlash</button>
    `);
    $("saveDisplayNameBtn").addEventListener("click", async () => {
      const val = $("editDisplayNameInput").value.trim();
      if (val.length < 2) return showToast("Ism kamida 2 ta harf bo'lsin");
      await saveSetting({ displayName: val });
      closeModal();
      showToast("✅ Ismingiz yangilandi!");
    });
  });

  // First-time Onboarding logic (custom display name, NEVER prefilled from Telegram)
  let selectedObGoal = 1;
  $("onboardingGoalRow").querySelectorAll(".ob-goal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("onboardingGoalRow").querySelectorAll(".ob-goal-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedObGoal = Number(btn.dataset.obgoal) || 1;
    });
  });

  $("onboardingNameInput").addEventListener("input", (e) => {
    $("onboardingSubmitBtn").disabled = e.target.value.trim().length < 2;
  });

  $("onboardingSubmitBtn").addEventListener("click", async () => {
    const name = $("onboardingNameInput").value.trim();
    if (name.length < 2) return;
    $("onboardingSubmitBtn").disabled = true;
    $("onboardingSubmitBtn").textContent = "Saqlanmoqda...";
    try {
      const res = await api("/api/onboarding", {
        method: "POST",
        body: JSON.stringify({ displayName: name, dailyGoal: selectedObGoal })
      });
      state.user = res.user;
      $("onboardingOverlay").classList.add("hidden");
      haptic("success");
      renderTopBarAndWorld();
      renderProfileTab();
      showToast(`Xush kelibsiz, ${name}! 🌙`);
    } catch (err) {
      showToast(err.message);
      $("onboardingSubmitBtn").disabled = false;
      $("onboardingSubmitBtn").textContent = "Marafonni boshlash →";
    }
  });

  $("goalPresets").querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      haptic("light");
      saveSetting({ dailyGoal: Number(btn.dataset.goal) });
      showToast(`Kunlik maqsad: ${btn.dataset.goal} pora`);
    });
  });

  $("toggleTajweed").addEventListener("change", (e) => saveSetting({ tajweedColors: e.target.checked }));
  $("reciterSelect").addEventListener("change", (e) => saveSetting({ reciter: e.target.value }));
  $("mushafSizeRange").addEventListener("input", (e) => { $("mushafSizeVal").textContent = e.target.value; });
  $("mushafSizeRange").addEventListener("change", (e) => saveSetting({ mushafFontSize: Number(e.target.value) }));
  $("toggleReminder").addEventListener("change", (e) => saveSetting({ reminderEnabled: e.target.checked }));
  $("reminderTimeSelect").addEventListener("change", (e) => saveSetting({ reminderTime: e.target.value }));

  $("copyRefBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText($("refLinkInput").value);
    showToast("Taklif havolasi nusxalandi!");
  });

  $("shareRefBtn").addEventListener("click", () => {
    shareToTelegram(
      `https://t.me/${state.botUsername}`,
      "Ushbu bot orqali har kuni Qur'oni Karim o'qib, 30 pora xatm qilishingiz mumkin. O'zi sizga eslatadi va ilhomlantiradi."
    );
  });
}

// ==================== BOOTSTRAP ====================
async function init() {
  bindEvents();
  try {
    const [meta, me] = await Promise.all([api("/api/quran/meta"), api("/api/me")]);
    state.meta = meta;
    state.user = me.user;
    state.todayLog = me.todayLog;
    state.stage = me.stage;
    state.globalStats = me.globalStats;
    state.botUsername = me.botUsername || "quronmarafon_bot";

    renderTopBarAndWorld();

    // Prompt new users to enter their own custom name (never auto-copy Telegram profile name!)
    if (!state.user.onboarded || !state.user.displayName) {
      $("onboardingNameInput").value = "";
      $("onboardingSubmitBtn").disabled = true;
      $("onboardingOverlay").classList.remove("hidden");
    }

    const urlTab = new URLSearchParams(window.location.search).get("tab");
    if (urlTab && ["quron", "reyting", "kunlik", "jamoa", "profil"].includes(urlTab)) {
      switchMainTab(urlTab);
    }
  } catch (err) {
    console.error("Init error:", err);
    showToast("Yuklashda xatolik yuz berdi");
  }
}

init();
