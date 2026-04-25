// ─── Starfield ──────────────────────────────────────────────────────────────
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

// ─── Default date = today ────────────────────────────────────────────────────
const dateInput = document.getElementById('dateInput');
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;

// ─── Data maps ───────────────────────────────────────────────────────────────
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

// ─── Local moon phase calculation (fallback / primary source) ─────────────────
// Based on the known new moon reference date and lunar cycle length.
function calcMoonPhaseLocally(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  // Known new moon: Jan 6, 2000 18:14 UTC
  const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
  const LUNAR_CYCLE = 29.53058867; // days

  const diffMs = date - knownNewMoon;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  const age = ((diffDays % LUNAR_CYCLE) + LUNAR_CYCLE) % LUNAR_CYCLE;

  // Illumination approximation
  const illumination = Math.round(
    ((1 - Math.cos((age / LUNAR_CYCLE) * 2 * Math.PI)) / 2) * 100
  );

  // Phase name from age
  let phaseName;
  if      (age < 1.85)  phaseName = 'New Moon';
  else if (age < 7.38)  phaseName = 'Waxing Crescent';
  else if (age < 9.22)  phaseName = 'First Quarter';
  else if (age < 14.77) phaseName = 'Waxing Gibbous';
  else if (age < 16.61) phaseName = 'Full Moon';
  else if (age < 22.15) phaseName = 'Waning Gibbous';
  else if (age < 23.99) phaseName = 'Last Quarter';
  else if (age < 29.53) phaseName = 'Waning Crescent';
  else                  phaseName = 'New Moon';

  return { phaseName, illumination, age: parseFloat(age.toFixed(1)) };
}

// ─── NASA moon image URL ──────────────────────────────────────────────────────
function nasaMoonImageUrl(moonAge) {
  // NASA SVS Dial-a-Moon: 0-29 frames mapped to moon age
  const frame = Math.min(Math.round(moonAge), 29);
  return `https://svs.gsfc.nasa.gov/vis/a000000/a004800/a004874/frames/730x730_1x1_30p/moon.${String(frame).padStart(4, '0')}.jpg`;
}

// ─── Render result card ───────────────────────────────────────────────────────
function renderCard({ dateStr, phaseName, illumination, age, source }) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const formattedDate = new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const symbol  = PHASE_SYMBOLS[phaseName] || '🌙';
  const desc    = PHASE_DESC[phaseName]    || '';
  const imgUrl  = nasaMoonImageUrl(age);

  document.getElementById('result').innerHTML = `
    <div class="moon-card p-8 md:p-10">

      <p class="text-center mb-6" style="font-size:0.7rem; letter-spacing:0.3em; text-transform:uppercase; color:rgba(184,196,208,0.4);">
        ${formattedDate}
      </p>

      <div class="flex flex-col items-center gap-6 mb-8">

        <div class="moon-image-wrap">
          <img
            id="moonImg"
            src="${imgUrl}"
            alt="Moon on ${formattedDate}"
            class="moon-img"
            width="200" height="200"
          />
        </div>

        <div class="text-center">
          <h2 class="phase-name text-2xl md:text-3xl mb-3">${phaseName}</h2>
          ${desc ? `<p class="text-sm leading-relaxed max-w-xs mx-auto" style="color:rgba(184,196,208,0.6); font-style:italic;">${desc}</p>` : ''}
        </div>
      </div>

      <!-- Stats -->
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
          <div class="stat-value">${age} <span style="font-size:0.75rem; opacity:0.5">days</span></div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Cycle Day</div>
          <div class="stat-value">${Math.round(age)} <span style="font-size:0.75rem; opacity:0.5">/ 30</span></div>
        </div>
      </div>

      ${source ? `<p class="text-center mb-4" style="font-size:0.6rem; letter-spacing:0.2em; color:rgba(184,196,208,0.25); text-transform:uppercase;">Source: ${source}</p>` : ''}

      <div class="deco-line"><span style="font-size:0.7rem; opacity:0.5">✦ ${symbol} ✦</span></div>
    </div>
  `;

  // Handle NASA image load failure → show emoji
  document.getElementById('moonImg').addEventListener('error', function () {
    this.parentElement.innerHTML = `<div class="phase-symbol">${symbol}</div>`;
  });
}

// ─── Main fetch ───────────────────────────────────────────────────────────────
async function fetchMoonPhase(dateStr) {
  const resultEl = document.getElementById('result');
  resultEl.innerHTML = `
    <div class="flex justify-center items-center py-16">
      <div class="spinner"></div>
    </div>`;

  // Always compute locally first as reliable baseline
  const local = calcMoonPhaseLocally(dateStr);

  try {
    // Try phaseofthemoontoday.com — free, no key, supports date lookup
    const url = `https://api.phaseofthemoontoday.com/v1/date/${dateStr}`;
    const res = await fetch(url);

    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();

    // Map API phase names (they may vary slightly)
    const apiPhase = data.phase || data.moon_phase || data.name;
    const apiIllum = data.illumination !== undefined
      ? Math.round(data.illumination)
      : local.illumination;
    const apiAge   = data.days_since_new !== undefined
      ? parseFloat(data.days_since_new.toFixed(1))
      : local.age;

    // Normalize phase name to our known keys
    const phaseName = normalizePhaseName(apiPhase) || local.phaseName;

    renderCard({
      dateStr,
      phaseName,
      illumination: apiIllum,
      age: apiAge,
      source: 'PhaseOfTheMoonToday API'
    });

  } catch (err) {
    // Fallback: use our local astronomical calculation — always works, no network needed
    console.warn('API unavailable, using local calculation:', err.message);
    renderCard({
      dateStr,
      phaseName:    local.phaseName,
      illumination: local.illumination,
      age:          local.age,
      source:       'Local astronomical calculation'
    });
  }
}

// ─── Normalize phase name variants from different APIs ────────────────────────
function normalizePhaseName(raw) {
  if (!raw) return null;
  const map = {
    'new':              'New Moon',
    'new moon':         'New Moon',
    'waxing crescent':  'Waxing Crescent',
    'first quarter':    'First Quarter',
    'waxing gibbous':   'Waxing Gibbous',
    'full':             'Full Moon',
    'full moon':        'Full Moon',
    'waning gibbous':   'Waning Gibbous',
    'last quarter':     'Last Quarter',
    'third quarter':    'Last Quarter',
    'waning crescent':  'Waning Crescent',
  };
  return map[raw.toLowerCase().trim()] || raw;
}

// ─── Events ──────────────────────────────────────────────────────────────────
document.getElementById('fetchBtn').addEventListener('click', () => {
  const d = dateInput.value;
  if (d) fetchMoonPhase(d);
});

dateInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && dateInput.value) fetchMoonPhase(dateInput.value);
});

// Auto-load today on open
fetchMoonPhase(today);