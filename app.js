// ── Data ──
const berufLabels = ['Leit. Ang. / Höh. Beamte / Selbst.', 'Qual. Ang. / Beamte (mittl./geh.)', 'Facharbeiter / Einf. Angestellte', 'Un-/Angelernte Arbeiter'];
const berufShort = ['Leit.Ang./Selbst.', 'Qual.Ang./Beamte', 'Facharb./einf.Ang.', 'Un-/Angelernte'];
const genderLabels = ['Männlich', 'Weiblich'], genderEmoji = ['♂', '♀'];
const alterLabels = ['Jung (<60)', 'Älter (60+)'], regionLabels = ['West', 'Ost'];

// ══════════════════════════════════════════════════════
//  DIMENSION 1: ENTGELT (Material Well-being)
// ══════════════════════════════════════════════════════
// ▸ Quelle: Bundesagentur für Arbeit, Entgeltstatistik 2024
// ▸ Medianentgelt Vollzeit brutto/Monat nach Anforderungsniveau:
//   Experte: 5.907€ · Spezialist: 4.586€ · Fachkraft: 3.592€ · Helfer: 2.536€
const berufEntgelt = [5907, 4586, 3592, 2536];

function computeEntgelt(b, g, a, r) {
  let e = berufEntgelt[b];
  if (g === 1) e = Math.round(e * 0.84);   // Destatis 2024: GPG −16%
  if (a === 1) e = Math.round(e * 1.12);   // BA Entgeltatlas: Ältere +12%
  if (r === 1) e = Math.round(e * 0.826);  // Destatis 2024: Ost −17,4%
  return Math.max(1000, e);
}

// ══════════════════════════════════════════════════════
//  DIMENSION 2: SUBJEKTIVE ZUFRIEDENHEIT
// ══════════════════════════════════════════════════════
// ▸ Quelle: IW Trends 4/2025 (IW Köln, Potthoff/Gabel, Jan. 2026)
//   "Lebenszufriedenheit in Deutschland – Trends, Einflussfaktoren
//    und politische Relevanz", Abbildung 4
//   Lebenszufriedenheit nach monatl. Haushaltsnettoeinkommen (0-10):
//     <1.000€: 6,22 · 1.000-1.500€: 6,88 · 1.500-2.000€: 8,00
//     2.000-2.500€: 7,86 · 3.500-4.000€: 8,59
//
//   Mapping auf Berufsstatus (via Brutto→Netto-Äquivalent):
//     Experte  (5.907€ brutto ≈ 3.500-4.000€ netto) → 8,59
//     Spezialist (4.586€ brutto ≈ 2.500-3.000€ netto) → 7,86
//     Fachkraft  (3.592€ brutto ≈ 2.000-2.500€ netto) → 7,86
//     Helfer     (2.536€ brutto ≈ 1.000-1.500€ netto) → 6,88
//
// ▸ Modifikator Region: Glücksatlas 2024 (SKL)
//   West 7,13 vs. Ost 6,79 → Δ = −0,34 Pkt.
//   Anwendung: Ost = Basiswert − 0,34
//
// ⚠ Kein publizierten Einzeleffekte für Geschlecht und Alter auf
//   Lebenszufriedenheit → keine Modifikatoren

const berufZufr = [8.59, 7.86, 7.86, 6.88];

function computeZufriedenheit(b, g, a, r) {
  let z = berufZufr[b];
  if (r === 1) z -= 0.34;   // Glücksatlas 2024: Ost −0,34 Pkt.
  return Math.round(z * 100) / 100;
}

// ══════════════════════════════════════════════════════
//  DIMENSION 3: GESUNDHEITSZUFRIEDENHEIT
// ══════════════════════════════════════════════════════
// ▸ Quelle: DIW Wochenbericht 34/2024
//   "Zufriedenheit mit Einkommen, Arbeit und Gesundheit"
//   SOEP-Daten 2004–2021, Skala 0–10
//
//   Gesundheitszufriedenheit nach Einkommensdrittel (2021):
//     Oberes Drittel:   7,3
//     Mittleres Drittel: 7,0
//     Unteres Drittel:  6,7
//
//   Mapping auf Berufsstatus:
//     Experte/Spezialist → oberes Drittel → 7,3
//     Fachkraft          → mittleres Drittel → 7,0
//     Helfer             → unteres Drittel → 6,7
//
// ▸ Modifikator Geschlecht: SOEP 2021
//   ♂ ~7,0 vs. ♀ ~6,7 → Δ = −0,3 Pkt.
//
// ⚠ Kein publizierter Ost-West- oder Alters-Einzeleffekt
//   auf Gesundheitszufriedenheit → keine weiteren Modifikatoren

const berufGesund = [7.3, 7.3, 7.0, 6.7];

function computeGesundheit(b, g, a, r) {
  let h = berufGesund[b];
  if (g === 1) h -= 0.3;  // SOEP 2021: ♀ −0,3 Pkt.
  return Math.round(h * 100) / 100;
}

// ══════════════════════════════════════════════════════
//  LAGEN GENERIEREN
// ══════════════════════════════════════════════════════
const xCombos32 = [];
for (let g = 0; g < 2; g++) for (let a = 0; a < 2; a++) for (let r = 0; r < 2; r++) xCombos32.push({ gender: g, alter: a, region: r });

const lagen32 = []; let nr32 = 1;
for (let b = 0; b < 4; b++) for (let x = 0; x < 8; x++) {
  const c = xCombos32[x];
  lagen32.push({
    nr: nr32++, beruf: b, gender: c.gender, alter: c.alter, region: c.region,
    entgelt: computeEntgelt(b, c.gender, c.alter, c.region),
    zufr: computeZufriedenheit(b, c.gender, c.alter, c.region),
    gesund: computeGesundheit(b, c.gender, c.alter, c.region)
  });
}

const maxEntgelt = Math.max(...lagen32.map(l => l.entgelt));
const lagen = lagen32;

// Dimension metadata
const dimMeta = {
  entgelt: { label: '💰 Entgelt', color: '#10b981', unit: '€', key: 'entgelt' },
  zufr: { label: '😊 Zufriedenheit', color: '#6c63ff', unit: '/10', key: 'zufr' },
  gesund: { label: '❤️ Gesundheit', color: '#f59e0b', unit: '/10', key: 'gesund' }
};

// ── Nav Menu ──
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.mode-content').forEach(p => p.classList.remove('active'));
    link.classList.add('active');
    document.getElementById('mode-' + link.dataset.mode).classList.add('active');
  });
});

// ── Accordion ──
document.querySelectorAll('.accordion-toggle').forEach(btn => {
  btn.addEventListener('click', () => { btn.classList.toggle('open'); btn.nextElementSibling.classList.toggle('open'); });
});

// ── Color helpers ──
function entgeltColor(e) {
  const ratio = e / maxEntgelt;
  return `rgba(16,185,129,${(0.15 + ratio * 0.75).toFixed(2)})`;
}
function zufrColor(z) {
  const ratio = (z - 6.0) / (9.0 - 6.0);
  return `rgba(108,99,255,${(0.15 + Math.max(0, ratio) * 0.75).toFixed(2)})`;
}
function gesundColor(h) {
  const ratio = (h - 6.0) / (8.0 - 6.0);
  return `rgba(245,158,11,${(0.15 + Math.max(0, ratio) * 0.75).toFixed(2)})`;
}
function formatEntgelt(e) { return e.toLocaleString('de-DE') + ' €'; }

// ── Heatmap state ──
let currentDim = 'entgelt';

function applyHeatmap(dim) {
  currentDim = dim;
  document.querySelectorAll('.dim-btn').forEach(b => b.classList.toggle('active', b.dataset.dim === dim));

  const descs = {
    none: 'Jede Zelle zeigt drei farbige Mini-Balken.',
    entgelt: '🟢 Medianentgelt brutto/Monat (BA f. Arbeit 2024)',
    zufr: '🟣 Lebenszufriedenheit 0–10 (IW Trends 4/2025)',
    gesund: '🟡 Gesundheitszufriedenheit 0–10 (DIW/SOEP WB 34/2024)'
  };
  document.getElementById('dimDesc').textContent = descs[dim];

  const leg = document.getElementById('legend');
  if (dim === 'none') {
    leg.classList.add('hidden');
    lagen.forEach(l => { const el = document.getElementById('hm-' + l.nr); if (el) el.style.opacity = 0; });
    document.querySelectorAll('.bars').forEach(b => b.style.opacity = '1');
    return;
  }

  leg.classList.remove('hidden');
  const colors = { entgelt: '#10b981', zufr: '#6c63ff', gesund: '#f59e0b' };
  document.getElementById('legendBar').style.background = `linear-gradient(90deg,#1a1a2e,${colors[dim]})`;
  document.querySelectorAll('.bars').forEach(b => b.style.opacity = '.2');

  const colorFns = { entgelt: entgeltColor, zufr: zufrColor, gesund: gesundColor };
  lagen.forEach(l => {
    const el = document.getElementById('hm-' + l.nr);
    if (el) { el.style.background = colorFns[dim](l[dim]); el.style.opacity = 1; }
  });
}

// ── Matrix ──
function buildMatrix() {
  const m = document.getElementById('matrix');
  let h = '';
  m.style.gridTemplateColumns = '160px repeat(8,1fr)';
  m.style.gridTemplateRows = 'auto auto auto repeat(4,1fr)';
  h += `<div class="corner" style="grid-row:1/4"><div class="corner-text"><span class="arrow-y">↓ Berufsstatus</span><br><span class="arrow-x">→ Geschlecht · Alter · Region</span></div></div>`;
  h += `<div class="header-gender gender-m" style="grid-column:2/6">♂ Männlich</div>`;
  h += `<div class="header-gender gender-f" style="grid-column:6/10;border-radius:0 12px 0 0">♀ Weiblich</div>`;
  h += `<div class="header-age age-jung-m" style="grid-column:2/4">Jung</div><div class="header-age age-alt-m" style="grid-column:4/6">Älter</div>`;
  h += `<div class="header-age age-jung-f" style="grid-column:6/8">Jung</div><div class="header-age age-alt-f" style="grid-column:8/10">Älter</div>`;
  for (let i = 0; i < 8; i++) h += `<div class="header-region">${regionLabels[xCombos32[i].region]}</div>`;
  for (let b = 0; b < 4; b++) {
    h += `<div class="y-label">${berufShort[b]}</div>`;
    for (let x = 0; x < 8; x++) {
      const l = lagen32[b * 8 + x];
      const eH = Math.round((l.entgelt / maxEntgelt) * 28);
      const zH = Math.round((l.zufr / 10) * 28);
      const gH = Math.round((l.gesund / 10) * 28);
      h += `<div class="lage" data-nr="${l.nr}" onclick="showModal(${l.nr})">
        <div class="heatmap-overlay" id="hm-${l.nr}"></div>
        <div class="lage-nr">${l.nr}</div>
        <div class="bars">
          <div class="bar bar-ent" style="height:${eH}px" title="💰 ${formatEntgelt(l.entgelt)}"></div>
          <div class="bar bar-zuf" style="height:${zH}px" title="😊 ${l.zufr}/10"></div>
          <div class="bar bar-ges" style="height:${gH}px" title="❤️ ${l.gesund}/10"></div>
        </div>
      </div>`;
    }
  }
  m.innerHTML = h;
}

// ── Streudiagramm ──
let bubbleHits = []; // stored positions for click detection

function drawBubble() {
  const canvas = document.getElementById('bubbleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.parentElement.clientWidth;
  const H = 420;
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  ctx.scale(dpr, dpr);

  const pad = { t: 30, r: 30, b: 50, l: 70 };
  const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;

  // Background
  ctx.fillStyle = '#14171f';
  ctx.fillRect(0, 0, W, H);

  // Axes
  const minE = 1500, maxE = 7000;
  const minZ = 6.0, maxZ = 9.5;

  // Grid
  ctx.strokeStyle = '#2a2f42'; ctx.lineWidth = 0.5;
  for (let e = 2000; e <= 6000; e += 1000) {
    const x = pad.l + ((e - minE) / (maxE - minE)) * pw;
    ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
    ctx.fillStyle = '#8a8faa'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
    ctx.fillText(e.toLocaleString('de-DE') + ' €', x, H - pad.b + 18);
  }
  for (let z = 6.5; z <= 9.0; z += 0.5) {
    const y = pad.t + ph - ((z - minZ) / (maxZ - minZ)) * ph;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + pw, y); ctx.stroke();
    ctx.fillStyle = '#8a8faa'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
    ctx.fillText(z.toFixed(1), pad.l - 8, y + 4);
  }

  // Axis labels
  ctx.fillStyle = '#8a8faa'; ctx.font = '11px Inter'; ctx.textAlign = 'center';
  ctx.fillText('Medianentgelt brutto/Monat (BA f. Arbeit 2024)', pad.l + pw / 2, H - 5);
  ctx.save(); ctx.translate(14, pad.t + ph / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText('Lebenszufriedenheit (IW Trends 4/2025)', 0, 0);
  ctx.restore();

  // Beruf colors
  const bColors = ['#6c63ff', '#3b82f6', '#10b981', '#f59e0b'];

  // Draw bubbles & store hit positions
  bubbleHits = [];
  lagen32.forEach(l => {
    const x = pad.l + ((l.entgelt - minE) / (maxE - minE)) * pw;
    const y = pad.t + ph - ((l.zufr - minZ) / (maxZ - minZ)) * ph;
    const radius = 6 + (l.gesund - 6) * 6; // Size = Gesundheit
    bubbleHits.push({ x, y, r: radius, nr: l.nr });
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bColors[l.beruf] + '88';
    ctx.fill();
    ctx.strokeStyle = bColors[l.beruf];
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px Inter'; ctx.textAlign = 'center';
    ctx.fillText(l.nr, x, y + 3);
  });

  // Click handler for bubbles
  canvas.onclick = (evt) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width * dpr);
    const scaleY = canvas.height / (rect.height * dpr);
    const mx = (evt.clientX - rect.left) * scaleX;
    const my = (evt.clientY - rect.top) * scaleY;

    for (let i = bubbleHits.length - 1; i >= 0; i--) {
      const b = bubbleHits[i];
      const dx = mx - b.x, dy = my - b.y;
      if (dx * dx + dy * dy <= (b.r + 5) * (b.r + 5)) { showModal(b.nr); return; }
    }
  };
  // Hover cursor
  canvas.onmousemove = (evt) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width * dpr);
    const scaleY = canvas.height / (rect.height * dpr);
    const mx = (evt.clientX - rect.left) * scaleX;
    const my = (evt.clientY - rect.top) * scaleY;

    let hit = false;
    for (const b of bubbleHits) {
      const dx = mx - b.x, dy = my - b.y;
      if (dx * dx + dy * dy <= (b.r + 5) * (b.r + 5)) { hit = true; break; }
    }
    canvas.style.cursor = hit ? 'pointer' : 'crosshair';
  };
}

// ── View Tabs ──
document.querySelectorAll('.view-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('view-' + btn.dataset.view).classList.add('active');
    if (btn.dataset.view === 'bubble') drawBubble();
  });
});

// ── Dim buttons ──
document.querySelectorAll('.dim-btn').forEach(btn => {
  btn.addEventListener('click', () => applyHeatmap(btn.dataset.dim));
});

// ── Modal ──
function barRow(label, val, maxVal, color, displayVal) {
  const pct = Math.round((val / maxVal) * 100);
  return `<div class="outcome-bar-row"><span class="outcome-bar-label">${label}</span><div class="outcome-bar-track"><div class="outcome-bar-fill" style="width:${pct}%;background:${color}"></div></div><span class="obv" style="color:${color}">${displayVal}</span></div>`;
}

function showModal(n) {
  const l = lagen[n - 1]; if (!l) return;
  document.getElementById('modalTitle').textContent = `Lage ${l.nr}`;
  const gc = l.gender === 0 ? 'tag-gender-m' : 'tag-gender-f';
  let tags = `<span class="tag tag-beruf">🏢 ${berufLabels[l.beruf]}</span><span class="tag ${gc}">${genderEmoji[l.gender]} ${genderLabels[l.gender]}</span><span class="tag tag-alter">📅 ${alterLabels[l.alter]}</span><span class="tag tag-region">📍 ${regionLabels[l.region]}</span>`;
  document.getElementById('modalTags').innerHTML = tags;

  // ── Entgelt
  let bars = '<div style="font-size:10px;font-weight:700;color:#10b981;margin:8px 0 3px">▸ Medianentgelt brutto/Monat (BA f. Arbeit 2024)</div>';
  bars += barRow('💰 Medianentgelt', l.entgelt, maxEntgelt, '#10b981', formatEntgelt(l.entgelt));

  const base = berufEntgelt[l.beruf];
  const diff = l.entgelt - base;
  const diffPct = ((diff / base) * 100).toFixed(1);
  const diffSign = diff >= 0 ? '+' : '';
  bars += `<div style="font-size:10px;margin-top:6px;color:#8a8faa"><div>📊 Basiswert (${berufShort[l.beruf]}): <strong style="color:#fff">${formatEntgelt(base)}</strong></div><div>📐 Effekt: <strong style="color:${diff >= 0 ? '#10b981' : '#ff6b8a'}">${diffSign}${formatEntgelt(Math.abs(diff))} (${diffSign}${diffPct}%)</strong></div></div>`;
  bars += '<div style="font-size:9px;margin-top:4px;color:#6a6f8a;line-height:1.6">';
  if (l.gender === 1) bars += '<div>♀ Gender Pay Gap: <strong>−16%</strong> (Destatis 2024)</div>';
  if (l.alter === 1) bars += '<div>📅 Erfahrungsprämie (60+): <strong>+12%</strong> (BA Entgeltatlas 2024)</div>';
  if (l.region === 1) bars += '<div>📍 Ost-West-Gefälle: <strong>−17,4%</strong> (Destatis 2024)</div>';
  bars += '</div>';

  // ── Zufriedenheit
  bars += '<div style="font-size:10px;font-weight:700;color:#6c63ff;margin:12px 0 3px">▸ Lebenszufriedenheit (IW Trends 4/2025, Skala 0–10)</div>';
  bars += barRow('😊 Zufriedenheit', l.zufr, 10, '#6c63ff', l.zufr.toFixed(2) + ' / 10');
  bars += '<div style="font-size:9px;margin-top:4px;color:#6a6f8a;line-height:1.6">';
  bars += `<div>📊 Basiswert (${berufShort[l.beruf]}): <strong>${berufZufr[l.beruf].toFixed(2)}</strong> (IW Trends Abb. 4)</div>`;
  if (l.region === 1) bars += '<div>📍 Ost-West-Gefälle: <strong>−0,34 Pkt.</strong> (Glücksatlas 2024)</div>';
  bars += '</div>';

  // ── Gesundheit
  bars += '<div style="font-size:10px;font-weight:700;color:#f59e0b;margin:12px 0 3px">▸ Gesundheitszufriedenheit (DIW/SOEP WB 34/2024, Skala 0–10)</div>';
  bars += barRow('❤️ Gesundheit', l.gesund, 10, '#f59e0b', l.gesund.toFixed(1) + ' / 10');
  bars += '<div style="font-size:9px;margin-top:4px;color:#6a6f8a;line-height:1.6">';
  const drittels = ['oberes', 'oberes', 'mittleres', 'unteres'];
  bars += `<div>📊 Einkommensdrittel: <strong>${drittels[l.beruf]} Drittel → ${berufGesund[l.beruf].toFixed(1)}</strong></div>`;
  if (l.gender === 1) bars += '<div>♀ Geschlechtereffekt: <strong>−0,3 Pkt.</strong> (SOEP 2021)</div>';
  bars += '</div>';

  document.getElementById('modalBars').innerHTML = bars;

  // Interpretation
  let t = '';
  if (l.entgelt >= 5000) t += '<strong>Überdurchschnittliches Entgelt.</strong> ';
  else if (l.entgelt < 2800) t += '<strong>Deutlich unterdurchschnittliches Entgelt – erhöhtes Armutsrisiko.</strong> ';
  else t += 'Mittleres Entgeltniveau. ';
  if (l.zufr >= 8.0) t += 'Hohe Lebenszufriedenheit. ';
  else if (l.zufr < 7.0) t += 'Unterdurchschnittliche Zufriedenheit. ';
  if (l.gesund < 6.8) t += '<strong>Niedrige Gesundheitszufriedenheit.</strong> ';
  if (l.beruf === 3 && l.region === 1 && l.gender === 1) t += '<strong>Kumulation von Benachteiligungen (Ost + weiblich + ungelernt).</strong>';
  else if (l.beruf === 3 && l.region === 1) t += '<strong>Kumulation: ungelernt + Ost.</strong>';
  document.getElementById('modalInterp').innerHTML = t;
  document.getElementById('modalOverlay').classList.add('active');
}

document.getElementById('modalClose').onclick = () => document.getElementById('modalOverlay').classList.remove('active');
document.getElementById('modalOverlay').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('active'); };

// ── Init ──
buildMatrix();
applyHeatmap('entgelt');
