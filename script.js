// ─── Starfield ───────────────────────────────────────────────────────────────
(function buildStars() {
  const sf = document.getElementById('starfield');
  for (let i = 0; i < 160; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%; top:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      --delay:${Math.random() * 4}s;
      --min-op:${0.05 + Math.random() * 0.25};
    `;
    sf.appendChild(s);
  }
})();

// ─── Default date = today ─────────────────────────────────────────────────────
const dateInput = document.getElementById('dateInput');
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;

// ─── Data maps ────────────────────────────────────────────────────────────────
const PHASE_SYMBOLS = {
  'New Moon':        '🌑',
  'Waxing Crescent': '🌒',
  'First Quarter':   '🌓',
  'Waxing Gibbous':  '🌔',
  'Full Moon':       '🌕',
  'Waning Gibbous':  '🌖',
  'Last Quarter':    '🌗',
  'Waning Crescent': '🌘',
};

const PHASE_DESC = {
  'New Moon':        'A time of new beginnings. The moon rests in shadow, gathering power for the cycle ahead.',
  'Waxing Crescent': 'Intentions take shape. A sliver of silver light grows with quiet determination.',
  'First Quarter':   'Half-light, half-shadow — a moment of decision and action.',
  'Waxing Gibbous':  'The moon swells toward fullness. Refinement and patience are called for.',
  'Full Moon':       'Peak illumination. Emotions run high; revelations emerge from the dark.',
  'Waning Gibbous':  'The tide turns inward. A time for gratitude and sharing wisdom.',
  'Last Quarter':    'Release and let go. The mirror of the First Quarter calls for surrender.',
  'Waning Crescent': 'The final breath before rebirth. Rest, reflect, and clear the way.',
};

// ─── Local moon phase calculation ─────────────────────────────────────────────
function calcMoonPhaseLocally(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
  const LUNAR_CYCLE = 29.53058867;

  const diffDays = (date - knownNewMoon) / (1000 * 60 * 60 * 24);
  const age = ((diffDays % LUNAR_CYCLE) + LUNAR_CYCLE) % LUNAR_CYCLE;
  const illumination = Math.round(((1 - Math.cos((age / LUNAR_CYCLE) * 2 * Math.PI)) / 2) * 100);

  let phaseName;
  if      (age < 1.85)  phaseName = 'New Moon';
  else if (age < 7.38)  phaseName = 'Waxing Crescent';
  else if (age < 9.22)  phaseName = 'First Quarter';
  else if (age < 14.77) phaseName = 'Waxing Gibbous';
  else if (age < 16.61) phaseName = 'Full Moon';
  else if (age < 22.15) phaseName = 'Waning Gibbous';
  else if (age < 23.99) phaseName = 'Last Quarter';
  else                  phaseName = 'Waning Crescent';

  return { phaseName, illumination, age: parseFloat(age.toFixed(2)) };
}

// ─── Canvas moon renderer ─────────────────────────────────────────────────────
// Correctly draws the lit/shadow terminator for any moon age 0–29.53 days.
//
// HOW THE SHADOW WORKS:
//   - The moon disk is always fully drawn as a lit surface.
//   - A dark overlay covers either the left or right hemisphere.
//   - An ellipse (the terminator) clips into or out of that covered half,
//     producing the crescent / gibbous shape.
//   - Waxing (age 0→14.77): lit on right, shadow on left
//   - Waning (age 14.77→29.53): lit on left, shadow on right
function drawMoon(canvasId, age) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  const S    = canvas.width;   // 220
  const cx   = S / 2;
  const cy   = S / 2;
  const r    = S / 2 - 6;
  const LUNAR_CYCLE = 29.53058867;

  ctx.clearRect(0, 0, S, S);

  // 1. Soft outer glow
  const glow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r + 20);
  glow.addColorStop(0,   'rgba(201,169,110,0.0)');
  glow.addColorStop(0.5, 'rgba(201,169,110,0.07)');
  glow.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.arc(cx, cy, r + 20, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  // 2. Moon surface
  const surface = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.05, cx, cy, r);
  surface.addColorStop(0,    '#dde8f2');
  surface.addColorStop(0.35, '#9ab0c0');
  surface.addColorStop(0.7,  '#607888');
  surface.addColorStop(1,    '#2c3e50');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = surface;
  ctx.fill();

  // 3. Craters
  const craters = [
    { dx:  0.22, dy: -0.18, rx: 0.10, ry: 0.08 },
    { dx: -0.28, dy:  0.32, rx: 0.13, ry: 0.10 },
    { dx:  0.08, dy:  0.38, rx: 0.07, ry: 0.06 },
    { dx: -0.12, dy: -0.42, rx: 0.08, ry: 0.07 },
    { dx:  0.40, dy:  0.12, rx: 0.06, ry: 0.05 },
    { dx: -0.08, dy:  0.06, rx: 0.15, ry: 0.12 },
    { dx:  0.18, dy: -0.50, rx: 0.05, ry: 0.04 },
    { dx: -0.40, dy: -0.10, rx: 0.07, ry: 0.06 },
  ];
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  craters.forEach(({ dx, dy, rx, ry }) => {
    const ex = cx + dx * r, ey = cy + dy * r;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx * r + 2, ry * r + 2, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx * r, ry * r, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.fill();
  });
  ctx.restore();

  // 4. Phase shadow
  const fraction = age / LUNAR_CYCLE; // 0→1
  const DARK = 'rgba(3, 7, 18, 0.95)';

  // Terminator x-radius as fraction of r:
  //   cos(fraction * 2π) goes: 1 (new) → 0 (1Q) → -1 (full) → 0 (3Q) → 1 (new)
  //   We want: at new moon → terminator at edge (crescent = 0 width)
  //            at quarter  → terminator at center (straight line)
  //            at full     → terminator at opposite edge
  const terminatorScale = Math.cos(fraction * 2 * Math.PI); // +1 to -1 to +1
  const tx = terminatorScale * r; // terminator ellipse x-radius (signed)

  const waxing = fraction < 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (fraction < 0.01 || fraction > 0.99) {
    // New Moon: fully dark
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, S, S);
  } else if (fraction > 0.49 && fraction < 0.51) {
    // Full Moon: no shadow
  } else if (waxing) {
    // === WAXING: lit on right, dark on left ===
    // Step A: fill entire left semicircle dark
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, true); // left arc
    ctx.closePath();
    ctx.fillStyle = DARK;
    ctx.fill();

    // Step B: terminator ellipse
    if (tx > 0) {
      // Crescent phase: terminator also darkens part of right side
      // Draw dark ellipse on right half using composite
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.ellipse(cx, cy, tx, r, 0, -Math.PI / 2, Math.PI / 2, false);
      ctx.closePath();
      ctx.fillStyle = DARK;
      ctx.fill();
    } else {
      // Gibbous phase: terminator cuts into left-side shadow, revealing lit area
      // Erase the ellipse from the shadow using destination-out
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(tx), r, 0, -Math.PI / 2, Math.PI / 2, false);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    // === WANING: lit on left, dark on right ===
    // Step A: fill entire right semicircle dark
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false); // right arc
    ctx.closePath();
    ctx.fillStyle = DARK;
    ctx.fill();

    // Step B: terminator ellipse (tx is negative in waning phase)
    const atx = Math.abs(tx);
    if (tx < 0) {
      // Crescent: darken more of left side
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.ellipse(cx, cy, atx, r, 0, Math.PI / 2, -Math.PI / 2, false);
      ctx.closePath();
      ctx.fillStyle = DARK;
      ctx.fill();
    } else {
      // Gibbous: reveal left side by erasing from shadow
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.ellipse(cx, cy, atx, r, 0, Math.PI / 2, -Math.PI / 2, false);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  ctx.restore();

  // 5. Gold rim
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(201,169,110,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ─── Render card ──────────────────────────────────────────────────────────────
function renderCard({ dateStr, phaseName, illumination, age, source }) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const formattedDate = new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const symbol = PHASE_SYMBOLS[phaseName] || '🌙';
  const desc   = PHASE_DESC[phaseName]    || '';

  document.getElementById('result').innerHTML = `
    <div class="moon-card p-8 md:p-10">
      <p class="text-center mb-6" style="font-size:0.7rem;letter-spacing:0.3em;text-transform:uppercase;color:rgba(184,196,208,0.4);">
        ${formattedDate}
      </p>
      <div class="flex flex-col items-center gap-6 mb-8">
        <div class="moon-image-wrap">
          <canvas id="moonCanvas" width="220" height="220" style="border-radius:50%;display:block;"></canvas>
        </div>
        <div class="text-center">
          <h2 class="phase-name text-2xl md:text-3xl mb-3">${phaseName}</h2>
          ${desc ? `<p class="text-sm leading-relaxed max-w-xs mx-auto" style="color:rgba(184,196,208,0.6);font-style:italic;">${desc}</p>` : ''}
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3 mb-6">
        <div class="stat-item col-span-3 sm:col-span-1">
          <div class="stat-label">Illumination</div>
          <div class="stat-value">${illumination}%</div>
          <div class="illum-bar-bg mt-2">
            <div class="illum-bar-fill" style="width:${illumination}%"></div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Moon Age</div>
          <div class="stat-value">${age} <span style="font-size:0.75rem;opacity:0.5">days</span></div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Cycle Day</div>
          <div class="stat-value">${Math.round(age)} <span style="font-size:0.75rem;opacity:0.5">/ 30</span></div>
        </div>
      </div>
      ${source ? `<p class="text-center mb-4" style="font-size:0.6rem;letter-spacing:0.2em;color:rgba(184,196,208,0.22);text-transform:uppercase;">Source: ${source}</p>` : ''}
      <div class="deco-line"><span style="font-size:0.7rem;opacity:0.5">✦ ${symbol} ✦</span></div>
    </div>
  `;

  drawMoon('moonCanvas', age);
}

// ─── Fetch + fallback ─────────────────────────────────────────────────────────
async function fetchMoonPhase(dateStr) {
  document.getElementById('result').innerHTML = `
    <div class="flex justify-center items-center py-16">
      <div class="spinner"></div>
    </div>`;

  const local = calcMoonPhaseLocally(dateStr);

  try {
    const res = await fetch(`https://api.phaseofthemoontoday.com/v1/date/${dateStr}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const phaseName    = normalizePhaseName(data.phase) || local.phaseName;
    const illumination = data.illumination !== undefined ? Math.round(data.illumination) : local.illumination;
    const age          = data.days_since_new !== undefined ? parseFloat(data.days_since_new.toFixed(2)) : local.age;

    renderCard({ dateStr, phaseName, illumination, age, source: 'PhaseOfTheMoonToday API' });
  } catch (err) {
    console.warn('API failed, using local calc:', err.message);
    renderCard({ dateStr, ...local, source: 'Local astronomical calculation' });
  }
}

function normalizePhaseName(raw) {
  if (!raw) return null;
  const map = {
    'new moon': 'New Moon', 'new': 'New Moon',
    'waxing crescent': 'Waxing Crescent',
    'first quarter': 'First Quarter',
    'waxing gibbous': 'Waxing Gibbous',
    'full moon': 'Full Moon', 'full': 'Full Moon',
    'waning gibbous': 'Waning Gibbous',
    'last quarter': 'Last Quarter', 'third quarter': 'Last Quarter',
    'waning crescent': 'Waning Crescent',
  };
  return map[raw.toLowerCase().trim()] || raw;
}

// ─── Events ───────────────────────────────────────────────────────────────────
document.getElementById('fetchBtn').addEventListener('click', () => {
  if (dateInput.value) fetchMoonPhase(dateInput.value);
});
dateInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && dateInput.value) fetchMoonPhase(dateInput.value);
});

fetchMoonPhase(today);