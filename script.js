    // ─── Starfield ──────────────────────────────────────────────────────────────
    (function buildStars() {
      const sf = document.getElementById('starfield');
      for (let i = 0; i < 160; i++) {
        const s = document.createElement('div');
        s.className = 'star';
        const size = Math.random() * 2 + 0.5;
        s.style.cssText = `
          width:${size}px; height:${size}px;
          left:${Math.random()*100}%; top:${Math.random()*100}%;
          --dur:${2 + Math.random()*4}s;
          --delay:${Math.random()*4}s;
          --min-op:${0.05 + Math.random()*0.25};
        `;
        sf.appendChild(s);
      }
    })();

    // ─── Default date = today ────────────────────────────────────────────────
    const dateInput = document.getElementById('dateInput');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // ─── Phase symbol map ────────────────────────────────────────────────────
    const PHASE_SYMBOLS = {
      'New Moon': '🌑',
      'Waxing Crescent': '🌒',
      'First Quarter': '🌓',
      'Waxing Gibbous': '🌔',
      'Full Moon': '🌕',
      'Waning Gibbous': '🌖',
      'Last Quarter': '🌗',
      'Waning Crescent': '🌘',
    };

    const PHASE_DESC = {
      'New Moon': 'A time of new beginnings. The moon rests in shadow, gathering power for the cycle ahead.',
      'Waxing Crescent': 'Intentions take shape. A sliver of silver light grows with quiet determination.',
      'First Quarter': 'Half-light, half-shadow — a moment of decision and action.',
      'Waxing Gibbous': 'The moon swells toward fullness. Refinement and patience are called for.',
      'Full Moon': 'Peak illumination. Emotions run high; revelations emerge from the dark.',
      'Waning Gibbous': 'The tide turns inward. A time for gratitude and sharing wisdom.',
      'Last Quarter': 'Release and let go. The mirror of the First Quarter calls for surrender.',
      'Waning Crescent': 'The final breath before rebirth. Rest, reflect, and clear the way.',
    };

    // ─── Main fetch ──────────────────────────────────────────────────────────
    async function fetchMoonPhase(dateStr) {
      const resultEl = document.getElementById('result');
      resultEl.innerHTML = `
        <div class="flex justify-center items-center py-16">
          <div class="spinner"></div>
        </div>`;

      try {
        // Parse date parts
        const [year, month, day] = dateStr.split('-').map(Number);

        // FarmSense free moon phase API (no key needed)
        const url = `https://api.farmsense.net/v1/moonphases/?d=${encodeURIComponent(
          Math.floor(new Date(year, month - 1, day).getTime() / 1000)
        )}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error('Network error');
        const data = await res.json();

        if (!data || !data[0]) throw new Error('No data returned');

        const moonData = data[0];
        const phaseName = moonData.Phase || 'Unknown Phase';
        const illumination = moonData.Illumination !== undefined
          ? Math.round(moonData.Illumination * 100)
          : null;
        const moonAge = moonData.Age !== undefined
          ? parseFloat(moonData.Age).toFixed(1)
          : null;
        const distance = moonData.Distance !== undefined
          ? Math.round(moonData.Distance).toLocaleString()
          : null;

        // Moon image from NASA's Dial-a-Moon (free, no key)
        // Uses the moon age (0-29) to pick a frame from their 8K atlas
        const ageInt = moonAge ? Math.round(parseFloat(moonAge)) : 0;
        const moonImageUrl = `https://svs.gsfc.nasa.gov/vis/a000000/a004800/a004874/frames/730x730_1x1_30p/moon.${String(ageInt).padStart(4,'0')}.jpg`;

        const symbol = PHASE_SYMBOLS[phaseName] || '🌙';
        const desc = PHASE_DESC[phaseName] || '';

        const formattedDate = new Date(year, month - 1, day).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        resultEl.innerHTML = `
          <div class="moon-card p-8 md:p-10">

            <!-- date heading -->
            <p class="text-center text-xs tracking-widest uppercase mb-6"
               style="color:rgba(184,196,208,0.4); letter-spacing:0.3em;">
              ${formattedDate}
            </p>

            <!-- Moon image + phase name -->
            <div class="flex flex-col items-center gap-6 mb-8">

              <div class="moon-image-wrap">
                <img
                  src="${moonImageUrl}"
                  alt="Moon on ${formattedDate}"
                  class="moon-img"
                  width="200" height="200"
                  onerror="this.onerror=null;this.src='';this.parentElement.innerHTML='<div class=\'phase-symbol\'>${symbol}</div>'"
                />
              </div>

              <div class="text-center">
                <h2 class="phase-name text-2xl md:text-3xl mb-2">${phaseName}</h2>
                ${desc ? `<p class="text-sm leading-relaxed max-w-xs mx-auto" style="color:rgba(184,196,208,0.6); font-style:italic;">${desc}</p>` : ''}
              </div>
            </div>

            <!-- Stats row -->
            <div class="grid grid-cols-2 sm:grid-cols-${moonAge ? '3' : '2'} gap-3 mb-6">

              ${illumination !== null ? `
              <div class="stat-item col-span-2 sm:col-span-1">
                <div class="stat-label">Illumination</div>
                <div class="stat-value">${illumination}%</div>
                <div class="illum-bar-bg mt-2">
                  <div class="illum-bar-fill" style="width:${illumination}%"></div>
                </div>
              </div>` : ''}

              ${moonAge ? `
              <div class="stat-item">
                <div class="stat-label">Moon Age</div>
                <div class="stat-value">${moonAge} <span style="font-size:0.75rem; opacity:0.5">days</span></div>
              </div>` : ''}

              ${distance ? `
              <div class="stat-item">
                <div class="stat-label">Distance</div>
                <div class="stat-value" style="font-size:0.9rem;">${distance} <span style="font-size:0.65rem; opacity:0.5">km</span></div>
              </div>` : ''}

            </div>

            <!-- Deco footer -->
            <div class="deco-line mt-4"><span style="font-size:0.7rem; opacity:0.5">✦ ${symbol} ✦</span></div>
          </div>
        `;

      } catch (err) {
        resultEl.innerHTML = `
          <div class="error-box text-center">
            <p class="mb-1" style="font-family:'Cinzel',serif; font-size:0.8rem; letter-spacing:0.2em;">The oracle is silent</p>
            <p style="font-size:0.85rem;">${err.message || 'Could not retrieve moon data. Please try again.'}</p>
          </div>`;
      }
    }

    // ─── Events ──────────────────────────────────────────────────────────────
    document.getElementById('fetchBtn').addEventListener('click', () => {
      const d = dateInput.value;
      if (!d) return;
      fetchMoonPhase(d);
    });

    dateInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') fetchMoonPhase(dateInput.value);
    });

    // Auto-load today on page open
    fetchMoonPhase(today);
  