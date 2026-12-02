let ResvgClass = null;
let resvgLoaded = false;

async function getResvg() {
  if (resvgLoaded) return ResvgClass;
  resvgLoaded = true;
  try {
    const mod = await import("@resvg/resvg-js");
    ResvgClass = mod.Resvg || mod.default?.Resvg || null;
  } catch (err) {
    console.warn("[ReportCard] @resvg/resvg-js unavailable, PNG disabled:", err.message);
    ResvgClass = null;
  }
  return ResvgClass;
}

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Original Madina Emerald & Antique Gold Weekly Report Card (PNG/SVG)
 */
export function buildWeeklyReportSvg(report, botUsername = "quronmarafon_uz_bot") {
  const rankText = `${report.rank}-o'rin`;
  const percentText = `eng faol ${report.topPercent}% qatorida`;
  const poraText = `${report.weekPoras || 0} pora`;
  const stageSub = `${escapeXml(report.stageTitle || "Sahro")} · ${report.currentKhatmPoras || 0}/30`;
  const weekRange = escapeXml(report.weekRange || "");
  const nameLabel = escapeXml(report.displayName || "Ishtirokchi");
  const totalPoras = `Jami: ${report.totalPoras || 0} pora`;
  const handle = `@${escapeXml(botUsername.replace(/^@/, ""))}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="900" height="520" viewBox="0 0 900 520" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#062318"/>
      <stop offset="55%" stop-color="#0D3E2C"/>
      <stop offset="100%" stop-color="#13543B"/>
    </linearGradient>
    <radialGradient id="goldGlow" cx="84%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#DFB462" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#DFB462" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.04"/>
    </linearGradient>
  </defs>

  <rect width="900" height="520" rx="28" fill="url(#bg)"/>
  <rect width="900" height="520" rx="28" fill="url(#goldGlow)"/>
  <rect x="14" y="14" width="872" height="492" rx="22" fill="none" stroke="#DFB462" stroke-opacity="0.32" stroke-width="1.5"/>

  <g transform="translate(808,90)" fill="none" stroke="#DFB462" stroke-opacity="0.18" stroke-width="2">
    <rect x="-46" y="-46" width="92" height="92" rx="6"/>
    <rect x="-46" y="-46" width="92" height="92" rx="6" transform="rotate(45)"/>
    <circle cx="0" cy="0" r="18"/>
  </g>

  <text x="48" y="66" fill="#E6C27A" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">QUR'ON MARAFONI · HAFTALIK HISOBOT</text>
  <text x="48" y="102" fill="#E9F5EE" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" font-weight="600">${nameLabel}  ·  ${weekRange}  ·  ${escapeXml(totalPoras)}</text>

  <rect x="48" y="136" width="390" height="148" rx="20" fill="url(#cardGrad)" stroke="#DFB462" stroke-opacity="0.30" stroke-width="1.5"/>
  <text x="78" y="206" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="44" font-weight="800">${escapeXml(rankText)}</text>
  <text x="78" y="248" fill="#B9DEC9" font-family="DejaVu Sans, Arial, sans-serif" font-size="21" font-weight="500">${escapeXml(percentText)}</text>

  <rect x="462" y="136" width="390" height="148" rx="20" fill="url(#cardGrad)" stroke="#DFB462" stroke-opacity="0.30" stroke-width="1.5"/>
  <text x="492" y="206" fill="#F6DFAC" font-family="DejaVu Sans, Arial, sans-serif" font-size="44" font-weight="800">${escapeXml(poraText)}</text>
  <text x="492" y="248" fill="#B9DEC9" font-family="DejaVu Sans, Arial, sans-serif" font-size="21" font-weight="500">${stageSub}</text>

  <rect x="48" y="312" width="804" height="110" rx="20" fill="#FFFFFF" fill-opacity="0.06" stroke="#DFB462" stroke-opacity="0.25" stroke-width="1.4"/>
  <text x="82" y="362" fill="#F8F3E6" font-family="DejaVu Sans, Arial, sans-serif" font-size="23" font-weight="600">Yaqinlaringizni ham Qur'on xatmiga chorlang —</text>
  <text x="82" y="394" fill="#B9DEC9" font-family="DejaVu Sans, Arial, sans-serif" font-size="21" font-weight="500">har bir o'qilgan harfning savobi sizga ham</text>

  <text x="48" y="476" fill="#A9CEBA" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="500">Oz bo'lsa ham, doimiy bo'lsin</text>
  <text x="852" y="476" text-anchor="end" fill="#E6C27A" font-family="DejaVu Sans, Arial, sans-serif" font-size="20" font-weight="700">${handle}</text>
</svg>`;
}

export async function renderWeeklyReportPng(report, botUsername) {
  const Resvg = await getResvg();
  if (!Resvg) throw new Error("PNG renderer unavailable on this host");
  const svg = buildWeeklyReportSvg(report, botUsername);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: 900 },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: "DejaVu Sans"
    }
  });
  return resvg.render().asPng();
}
