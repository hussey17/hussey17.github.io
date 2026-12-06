/*
 * Project-themed margin schematics for the peer-evaluation form.
 *
 * Each course project has two design variants. Graphics are laid out down both
 * margins for the full height of the page, so a longer form (more teammates)
 * gets more of them, and each one fades in as it scrolls into view.
 * Purely decorative: aria-hidden, no pointer events, hidden below 1240px.
 */
(() => {
  'use strict';

  const W = 200;

  // ---------- library: theme -> [variant A, variant B] ----------
  const LIB = {
    skill: [
      { h: 180, cap: 'SKILL FILES', body: `
        <path class="s" d="M30 10 h104 l26 26 v120 h-130 z"/><path class="s" d="M134 10 v26 h26"/>
        <text x="42" y="30" class="t tc">SKILL.md</text>
        <text x="42" y="52" class="t">---</text>
        <text x="42" y="65" class="t"><tspan class="tv">name:</tspan> pr-review</text>
        <text x="42" y="78" class="t"><tspan class="tv">tools:</tspan> [git, gh]</text>
        <text x="42" y="91" class="t">---</text>
        <rect x="42" y="102" width="92" height="3.5" rx="1.75" class="ty fc" style="--d:0s"/>
        <rect x="42" y="112" width="74" height="3.5" rx="1.75" class="ty fc" style="--d:.5s"/>
        <rect x="42" y="122" width="100" height="3.5" rx="1.75" class="ty fc" style="--d:1s"/>
        <rect x="42" y="132" width="60" height="3.5" rx="1.75" class="ty fc" style="--d:1.5s"/>
        <g class="m-scan"><circle cx="150" cy="120" r="13" class="v"/><line x1="159.5" y1="129.5" x2="171" y2="141" class="v" stroke-width="2.6"/></g>` },
      { h: 160, cap: 'SKILL COMMITS', body: `
        <text x="4" y="14" class="t">git log -- skills/</text>
        <line x1="10" y1="32" x2="10" y2="92" class="s" stroke-opacity=".35"/>
        ${[['feat', 'chip-c', 'add retry tool'], ['fix', 'chip-r', 'typo in description'], ['docs', 'chip-v', 'expand usage'], ['refactor', 'chip-g', 'split scripts']]
          .map(([type, cls, msg], i) => `
          <g class="seq" style="--d:${i * 0.5}s">
            <circle cx="10" cy="${32 + i * 20}" r="3.5" class="nd"/>
            <rect x="20" y="${25 + i * 20}" width="44" height="14" rx="7" class="${cls}"/>
            <text x="42" y="${35 + i * 20}" text-anchor="middle" class="tm">${type}</text>
            <text x="70" y="${35 + i * 20}" class="t">${msg}</text>
          </g>`).join('')}
        <rect x="4" y="112" width="70" height="7" class="ty chip-c" style="--d:2.2s"/>
        <rect x="74" y="112" width="40" height="7" class="ty chip-r" style="--d:2.4s"/>
        <rect x="114" y="112" width="30" height="7" class="ty chip-v" style="--d:2.6s"/>
        <rect x="144" y="112" width="44" height="7" class="ty chip-g" style="--d:2.8s"/>
        <text x="4" y="134" class="t">taxonomy · 4 change types</text>` },
    ],

    pr: [
      { h: 170, cap: 'PR REVIEW COST', body: `
        <rect x="4" y="6" width="192" height="128" rx="8" class="s"/>
        <circle cx="16" cy="18" r="3" class="v"/><circle cx="16" cy="34" r="3" class="v"/><line x1="16" y1="21" x2="16" y2="31" class="v"/>
        <circle cx="28" cy="34" r="3" class="v"/><path d="M28 31 V24 Q28 18 22 18" class="v"/>
        <text x="38" y="23" class="t tc">#482 add retry logic</text>
        <text x="38" y="36" class="t">+48 −12 · 3 files</text>
        <line x1="4" y1="46" x2="196" y2="46" class="s" stroke-opacity=".3"/>
        ${[['+', 'add', 110], ['+', 'add', 84], ['−', 'del', 96], ['+', 'add', 124], ['−', 'del', 60]]
          .map(([sign, cls, w], i) => `
          <text x="10" y="${60 + i * 10}" class="t ${cls === 'add' ? 'tg' : 'tr'}">${sign}</text>
          <rect x="20" y="${55 + i * 10}" width="${w}" height="5" rx="2" class="ty ${cls}" style="--d:${i * 0.35}s"/>`).join('')}
        <text x="14" y="116" class="t">review cost</text>
        <text x="14" y="127" class="t tc">≈ 3.2 h · 2 rounds</text>
        <circle cx="166" cy="119" r="8" class="nd"/><circle cx="180" cy="119" r="8" class="nd nd-v"/>
        <text x="166" y="122" text-anchor="middle" class="tm">A</text><text x="180" y="122" text-anchor="middle" class="tm">B</text>` },
      { h: 150, cap: 'PULL REQUESTS', body: `
        <text x="4" y="14" class="t">feature/cache → main</text>
        <line x1="8" y1="88" x2="192" y2="88" class="s"/>
        <path d="M60 88 C 70 52, 80 52, 92 52 L 128 52 C 140 52, 146 78, 150 88" class="v m-flow"/>
        <circle cx="22" cy="88" r="5" class="nd"/><circle cx="60" cy="88" r="5" class="nd"/>
        <circle cx="150" cy="88" r="6" class="nd nd-v"/><circle cx="186" cy="88" r="5" class="nd"/>
        <circle cx="98" cy="52" r="4.5" class="nd nd-v"/><circle cx="120" cy="52" r="4.5" class="nd nd-v"/>
        <rect x="80" y="24" width="58" height="16" rx="8" class="v"/><text x="109" y="35" text-anchor="middle" class="t tv">PR #91</text>
        <g class="seq" style="--d:.4s"><rect x="6" y="104" width="62" height="18" rx="5" class="s"/><text x="13" y="116" class="t tg">LGTM ✓</text></g>
        <g class="seq" style="--d:1.2s"><rect x="74" y="104" width="120" height="18" rx="5" class="s"/><text x="81" y="116" class="t">nit: rename var</text></g>` },
    ],

    langchain: [
      { h: 160, cap: 'LANGCHAIN', body: `
        <text x="4" y="20" class="t">chain = <tspan class="tc">prompt</tspan> | <tspan class="tv">llm</tspan> | parser</text>
        <rect x="4" y="44" width="50" height="30" rx="7" class="s"/><text x="29" y="63" text-anchor="middle" class="t">prompt</text>
        <rect x="75" y="44" width="50" height="30" rx="7" class="v"/><text x="100" y="63" text-anchor="middle" class="t tv">llm</text>
        <rect x="146" y="44" width="50" height="30" rx="7" class="s"/><text x="171" y="63" text-anchor="middle" class="t">parser</text>
        <rect x="56" y="55" width="11" height="8" rx="4" class="s"/><rect x="63" y="55" width="11" height="8" rx="4" class="v"/>
        <rect x="127" y="55" width="11" height="8" rx="4" class="v"/><rect x="134" y="55" width="11" height="8" rx="4" class="s"/>
        <circle cx="29" cy="59" r="3" class="m-pulse"/>
        <line x1="100" y1="74" x2="100" y2="102" class="v m-flow"/>
        <rect x="66" y="102" width="68" height="24" rx="6" class="s" stroke-dasharray="4 3"/><text x="100" y="118" text-anchor="middle" class="t">retriever</text>` },
      { h: 160, cap: 'AGENT LOOP', body: `
        <text x="4" y="10" class="t">agent_executor.invoke()</text>
        <circle cx="100" cy="72" r="42" class="s" stroke-dasharray="3 4"/>
        <g class="m-orbit"><circle cx="100" cy="30" r="3.2" class="m-dot"/></g>
        <rect x="72" y="21" width="56" height="18" rx="9" class="v fill-bg"/><text x="100" y="33" text-anchor="middle" class="t tv">thought</text>
        <rect x="112" y="86" width="56" height="18" rx="9" class="s fill-bg"/><text x="140" y="98" text-anchor="middle" class="t tc">action</text>
        <rect x="32" y="86" width="56" height="18" rx="9" class="s fill-bg"/><text x="60" y="98" text-anchor="middle" class="t">observe</text>
        ${['search', 'sql', 'python'].map((tool, i) => `
          <g class="seq" style="--d:${i * 0.6}s"><rect x="${10 + i * 64}" y="124" width="52" height="16" rx="4" class="s"/>
          <text x="${36 + i * 64}" y="135" text-anchor="middle" class="t">${tool}</text></g>`).join('')}` },
    ],

    hci4d: [
      { h: 170, cap: 'HCI4D', body: `
        <rect x="16" y="6" width="76" height="138" rx="12" class="s"/>
        <line x1="44" y1="14" x2="64" y2="14" class="s"/>
        <g class="seq" style="--d:0s"><rect x="24" y="26" width="48" height="14" rx="6" class="v"/><rect x="30" y="31.5" width="30" height="3" rx="1.5" class="fv"/></g>
        <g class="seq" style="--d:.7s"><rect x="36" y="46" width="48" height="14" rx="6" class="s"/><rect x="42" y="51.5" width="34" height="3" rx="1.5" class="fc"/></g>
        ${[10, 18, 26, 14, 22, 30, 16, 24, 12].map((hgt, i) => `
          <rect x="${27 + i * 6}" y="${90 - hgt / 2}" width="3" height="${hgt}" rx="1.5" class="m-wave" style="--d:${(i * 0.11).toFixed(2)}s"/>`).join('')}
        <circle cx="54" cy="124" r="9" class="v"/><circle cx="54" cy="124" r="3.5" class="fv"/>
        <text x="104" y="40" class="t tc">guidelines</text>
        ${['voice-first', 'local language', 'cultural fit', 'low literacy'].map((g, i) => `
          <text x="104" y="${60 + i * 17}" class="t seq" style="--d:${0.4 + i * 0.5}s"><tspan class="tg">✓</tspan> ${g}</text>`).join('')}` },
      { h: 150, cap: 'DESIGN GUIDELINES', body: `
        <rect x="86" y="54" width="28" height="44" rx="5" class="v"/><line x1="96" y1="92" x2="104" y2="92" class="v"/>
        ${[[30, 30, 'family'], [170, 30, 'scholar'], [30, 96, 'community'], [170, 96, 'elders']].map(([x, y, label], i) => `
          <line x1="${x}" y1="${y + 8}" x2="100" y2="76" class="s m-flow" stroke-opacity=".45"/>
          <g class="seq" style="--d:${i * 0.5}s">
            <circle cx="${x}" cy="${y}" r="6" class="nd"/>
            <path d="M${x - 9} ${y + 18} q9 -12 18 0" class="s"/>
            <text x="${x}" y="${y + 30}" text-anchor="middle" class="t">${label}</text>
          </g>`).join('')}
        <circle cx="100" cy="76" r="20" class="s m-ring"/>` },
    ],

    vision: [
      { h: 150, cap: 'VISION HIERARCHIES', body: `
        <rect x="4" y="8" width="112" height="88" rx="6" class="s"/>
        <rect x="14" y="20" width="92" height="66" rx="3" class="v" stroke-dasharray="4 3"/>
        <rect x="22" y="30" width="38" height="46" rx="2" class="s"/>
        <rect x="66" y="30" width="32" height="20" rx="2" class="s"/>
        <rect x="66" y="56" width="32" height="20" rx="2" class="s"/>
        <line x1="6" y1="12" x2="114" y2="12" class="m-scanline"/>
        <line x1="116" y1="28" x2="154" y2="20" class="v" stroke-dasharray="3 3"/>
        <path class="s" d="M160 20 L138 58 M160 20 L182 58 M138 58 L126 96 M138 58 L150 96 M182 58 L182 96"/>
        <g class="m-nodes"><circle cx="160" cy="20" r="5"/><circle cx="138" cy="58" r="4.5"/><circle cx="182" cy="58" r="4.5"/><circle cx="126" cy="96" r="4"/><circle cx="150" cy="96" r="4"/><circle cx="182" cy="96" r="4"/></g>
        <text x="4" y="116" class="t">depth=3 · nodes=6</text>` },
      { h: 150, cap: 'UI LAYERS', body: `
        <text x="4" y="14" class="t">hierarchy.recover(img)</text>
        ${[['window', 's', 110], ['panel', 'v', 84], ['button', 's', 58]].map(([label, cls, y], i) => `
          <g class="m-layer" style="--d:${i * 0.4}s">
            <polygon points="8,${y} 108,${y} 136,${y - 20} 36,${y - 20}" class="${cls} fill-bg"/>
            ${i === 2 ? `<rect x="60" y="${y - 14}" width="30" height="8" rx="2" class="fc"/>` : ''}
          </g>
          <text x="146" y="${y - 6}" class="t ${i === 2 ? 'tc' : ''}">z${i} ${label}</text>`).join('')}` },
    ],

    build: [
      { h: 150, cap: 'BUILD PREDICTION', body: `
        <text x="4" y="14" class="t">ci · build #4182</text>
        <path class="v" d="M57 44 C 70 76, 130 76, 143 44" stroke-dasharray="4 3"/>
        <line x1="14" y1="44" x2="186" y2="44" class="s"/>
        <g class="seq" style="--d:0s"><circle cx="14" cy="44" r="8" class="nd"/><path d="M10 44 l3 3 l6 -6" class="ok"/></g>
        <g class="seq" style="--d:.6s"><circle cx="57" cy="44" r="8" class="nd"/><path d="M53 44 l3 3 l6 -6" class="ok"/></g>
        <g class="seq" style="--d:1.2s"><circle cx="100" cy="44" r="8" class="nd"/><path d="M96.5 40.5 l7 7 M103.5 40.5 l-7 7" class="bad"/></g>
        <g class="seq" style="--d:1.8s"><circle cx="143" cy="44" r="8" class="nd"/><path d="M139 44 l3 3 l6 -6" class="ok"/></g>
        <g class="seq" style="--d:2.4s"><circle cx="186" cy="44" r="8" class="nd"/><circle cx="186" cy="44" r="2.5" class="pending"/></g>
        <text x="4" y="101" class="t">p(fail)</text>
        <rect x="48" y="93" width="138" height="8" rx="4" class="s"/>
        <rect x="48" y="93" width="32" height="8" rx="4" class="m-gauge"/>
        <text x="186" y="118" text-anchor="end" class="t tc">0.23</text>` },
      { h: 150, cap: 'BATCHING', body: `
        <text x="4" y="14" class="t">batch=4 · bisect on fail</text>
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${8 + i * 23}" y="28" width="16" height="16" rx="3" class="s seq" style="--d:${i * 0.2}s"/>`).join('')}
        <path d="M8 52 v6 h85 v-6" class="v"/><path d="M100 52 v6 h85 v-6" class="v"/>
        <circle cx="50" cy="74" r="8" class="nd"/><path d="M46 74 l3 3 l6 -6" class="ok"/>
        <circle cx="142" cy="74" r="8" class="nd"/><path d="M138.5 70.5 l7 7 M145.5 70.5 l-7 7" class="bad"/>
        <path d="M142 82 V90 M142 90 L120 102 M142 90 L164 102" class="s m-flow"/>
        <g class="seq" style="--d:1.8s"><rect x="102" y="102" width="36" height="16" rx="4" class="s"/><text x="120" y="113" text-anchor="middle" class="t">5,6</text></g>
        <g class="seq" style="--d:2.4s"><rect x="146" y="102" width="36" height="16" rx="4" class="bad-box"/><text x="164" y="113" text-anchor="middle" class="t tr">7,8</text></g>` },
    ],

    leaderboard: [
      { h: 150, cap: 'LEADERBOARDS', body: `
        <text x="4" y="14" class="t">leaderboard · pass@1</text>
        ${[[140, '71.2'], [118, '64.8'], [96, '58.3'], [70, '49.0']].map(([w, score], i) => `
          <text x="4" y="${40 + i * 22}" class="t ${i === 0 ? 'tc' : ''}">#${i + 1}</text>
          <rect x="28" y="${30 + i * 22}" width="${w}" height="12" rx="3" class="m-bar ${i === 0 ? 'lead' : ''}" style="--d:${i * 0.25}s"/>
          <text x="${34 + w}" y="${40 + i * 22}" class="t">${score}</text>`).join('')}` },
      { h: 150, cap: 'BENCHMARK TRENDS', body: `
        <text x="4" y="14" class="t">sota over time</text>
        <path d="M14 24 V110 H192" class="s" stroke-opacity=".4"/>
        <line x1="14" y1="40" x2="192" y2="40" class="v" stroke-dasharray="4 3"/>
        <text x="190" y="34" text-anchor="end" class="t tv">SOTA</text>
        <polyline points="14,104 44,100 74,96 104,86 134,84 164,72 192,66" pathLength="100" class="m-draw draw-b"/>
        <polyline points="14,100 44,92 74,80 104,74 134,58 164,50 192,42" pathLength="100" class="m-draw draw-a"/>
        <polygon points="192,35 194,40 199,40 195,43 197,48 192,45 187,48 189,43 185,40 190,40" class="star"/>
        ${['q1', 'q2', 'q3', 'q4'].map((q, i) => `<text x="${30 + i * 48}" y="124" class="t">${q}</text>`).join('')}` },
    ],

    fastapi: [
      { h: 150, cap: 'FASTAPI · DI', body: `
        <text x="4" y="14" class="t"><tspan class="tv">@app</tspan>.get("/items/{id}")</text>
        <rect x="4" y="34" width="62" height="24" rx="6" class="s"/><text x="35" y="50" text-anchor="middle" class="t">get_db</text>
        <rect x="4" y="74" width="62" height="24" rx="6" class="s"/><text x="35" y="90" text-anchor="middle" class="t">auth</text>
        <path class="v m-flow" d="M66 46 C 78 46, 78 62, 88 62 M66 86 C 78 86, 78 70, 88 70 M148 66 L160 66"/>
        <rect x="88" y="54" width="60" height="24" rx="6" class="v"/><text x="118" y="70" text-anchor="middle" class="t tv">Depends</text>
        <rect x="160" y="54" width="38" height="24" rx="6" class="s"/><text x="179" y="70" text-anchor="middle" class="t tc">route</text>
        <text x="4" y="120" class="t">db = <tspan class="tc">Depends</tspan>(get_db)</text>` },
      { h: 150, cap: 'FASTAPI ROUTES', body: `
        ${[['GET', 'chip-c', '/items'], ['POST', 'chip-g', '/items'], ['DELETE', 'chip-r', '/items/{id}']].map(([m, cls, path], i) => `
          <g class="seq" style="--d:${i * 0.45}s">
            <rect x="4" y="${6 + i * 20}" width="40" height="14" rx="3" class="${cls}"/>
            <text x="24" y="${16 + i * 20}" text-anchor="middle" class="tm">${m}</text>
            <text x="52" y="${16 + i * 20}" class="t">${path}</text>
          </g>`).join('')}
        <rect x="4" y="70" width="192" height="52" rx="6" class="s"/>
        <rect x="148" y="77" width="42" height="14" rx="7" class="chip-g"/><text x="169" y="87" text-anchor="middle" class="tm">200 OK</text>
        <text x="12" y="92" class="t ty-txt" style="--d:.6s">{ <tspan class="tv">"id"</tspan>: 7,</text>
        <text x="12" y="108" class="t ty-txt" style="--d:1.2s">  <tspan class="tv">"status"</tspan>: <tspan class="tc">"ok"</tspan> }</text>` },
    ],
  };

  // PR first: it's the most universally recognisable, then alternate topics so
  // neighbouring graphics never feel alike.
  const ORDER = ['skill', 'pr', 'langchain', 'hci4d', 'vision', 'build', 'leaderboard', 'fastapi'];
  const START = 150;   // px from the top of the page
  const GAP = 300;     // vertical step between graphics (they alternate sides)
  const BOTTOM_PAD = 260;

  function svgFor(i) {
    const theme = ORDER[i % ORDER.length];
    const variant = Math.floor(i / ORDER.length) % 2;
    const m = LIB[theme][variant];
    const side = i % 2 === 0 ? 'left' : 'right';
    const capY = m.h - 6;
    return `<svg class="motif ${side}" data-theme="${theme}-${variant}" style="top:${START + i * GAP}px" viewBox="0 0 ${W} ${m.h}">
      <g class="mf">${m.body}<text x="4" y="${capY}" class="cap">// ${m.cap}</text></g></svg>`;
  }

  let layer, io;
  function layout() {
    if (!layer || getComputedStyle(layer).display === 'none') return;
    const height = document.body.offsetHeight;
    const slots = Math.max(0, Math.floor((height - START - BOTTOM_PAD) / GAP) + 1);
    while (layer.children.length < slots) {
      layer.insertAdjacentHTML('beforeend', svgFor(layer.children.length));
      const el = layer.lastElementChild;
      if (io) io.observe(el); else el.classList.add('in');
    }
    while (layer.children.length > slots) {
      const el = layer.lastElementChild;
      if (io) io.unobserve(el);
      el.remove();
    }
  }

  function init() {
    layer = document.getElementById('motifs');
    if (!layer) return;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 });
    }
    // ResizeObserver already batches per frame; resize events are debounced.
    let timer = null;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(layout, 60); };
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(document.body);
    window.addEventListener('resize', schedule);
    layout();
  }

  // refresh() lets the form re-lay graphics right after it changes length,
  // without relying only on ResizeObserver (which pauses in background tabs).
  window.PeerMotifs = { init, refresh: layout };
})();
