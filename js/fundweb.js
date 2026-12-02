/*
 * Dry Powder Dispatch: "venture web" panel.
 * A scanning list, a log and a drifting 3D network of venture firms. Adapted from the fund-web sketch in
 * kodekave.github.io (public/fund-web). Illustrative only: firm names are real, but every link, hop and log line is
 * generated from a fixed seed. It does not describe real relationships or activity.
 * Colours come from the page's own CSS variables (--fw-ink, --fw-accent, --fw-neon, --fw-paper on .fundweb),
 * so the panel follows light and dark mode. The loop pauses off-screen and slows down for reduced motion.
 */
(() => {
  "use strict";

  const root = document.querySelector("[data-fundweb]");
  if (!root) return;
  const listEl = root.querySelector("[data-fw-list]");
  const scanEl = root.querySelector("[data-fw-scan]");
  const logEl = root.querySelector("[data-fw-log]");
  const host = root.querySelector("[data-fw-graph]");
  const cv = root.querySelector("[data-fw-canvas]");
  const hNodes = root.querySelector("[data-fw-nodes]");
  const hActive = root.querySelector("[data-fw-active]");
  const hPos = root.querySelector("[data-fw-pos]");
  if (!listEl || !scanEl || !logEl || !host || !cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  /* ---------- seeded random ---------- */
  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(11);
  const pick = (a) => a[(rnd() * a.length) | 0];
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = reduceQuery.matches;
  reduceQuery.addEventListener && reduceQuery.addEventListener("change", (e) => { reduce = e.matches; });

  /* ---------- names: the 14 hubs first, then the rest ---------- */
  const HUBS = ["Y Combinator", "Andreessen Horowitz", "Sequoia Capital", "Accel", "Index Ventures", "Benchmark", "Founders Fund",
    "Lightspeed", "General Catalyst", "Tiger Global", "SoftBank Vision Fund", "Peak XV Partners", "Khosla Ventures", "Techstars"];
  const REST = ["Kleiner Perkins", "Greylock", "Bessemer Venture Partners", "Insight Partners", "NEA", "GGV Capital", "IVP", "Battery Ventures",
    "Union Square Ventures", "First Round Capital", "Initialized Capital", "SV Angel", "Craft Ventures", "Coatue", "Thrive Capital",
    "Ribbit Capital", "QED Investors", "Spark Capital", "Redpoint", "Menlo Ventures", "Norwest", "Foundation Capital", "Felicis", "Lux Capital",
    "8VC", "Bain Capital Ventures", "Balderton Capital", "Atomico", "Northzone", "Creandum", "Point Nine", "Seedcamp", "Entrepreneur First",
    "LocalGlobe", "Notion Capital", "Hoxton Ventures", "Octopus Ventures", "Frontline Ventures", "Dawn Capital", "Eight Roads", "Highland Europe",
    "Cherry Ventures", "Earlybird", "HV Capital", "Project A", "Speedinvest", "Lakestar", "Partech", "Alven", "Elevation Capital", "Blume Ventures",
    "Nexus Venture Partners", "Matrix Partners India", "Chiratae Ventures", "Stellaris Venture Partners", "Kalaari Capital", "India Quotient",
    "3one4 Capital", "Speciale Invest", "Antler", "100X.VC", "Info Edge Ventures", "Fireside Ventures", "Orios Venture Partners", "Endiya Partners",
    "Inflection Point Ventures", "Titan Capital", "Better Capital", "Venture Catalysts", "Z47", "Omidyar Network India", "Premji Invest",
    "Kae Capital", "Axilor Ventures", "Prime Venture Partners", "Ankur Capital", "Aavishkaar Capital", "Unicorn India Ventures", "Hustle Fund",
    "Pear VC", "Precursor Ventures", "Slow Ventures", "Homebrew", "Susa Ventures", "Haystack", "Afore Capital", "Backstage Capital",
    "Forerunner Ventures", "Obvious Ventures", "Fifth Wall", "DCVC", "Playground Global", "Canaan Partners", "Mayfield", "Scale Venture Partners",
    "TCV", "General Atlantic", "Warburg Pincus", "Summit Partners", "Dragoneer", "D1 Capital", "Altimeter", "Greenoaks", "Mubadala", "Temasek",
    "GIC", "Hillhouse Capital", "HongShan", "Qiming Venture Partners", "East Ventures", "Openspace Ventures", "Jungle Ventures",
    "Golden Gate Ventures", "Vertex Ventures", "Wavemaker Partners", "SOSV", "500 Global", "Plug and Play", "Village Global", "Mantis VC",
    "Gradient Ventures", "Radical Ventures", "Air Street Capital", "Amplify Partners", "Anthemis Group", "Bloomberg Beta", "Boldstart Ventures",
    "CRV", "Cathay Innovation", "Collaborative Fund", "Emergence Capital", "FirstMark Capital", "Flybridge", "Foresite Capital", "Founder Collective",
    "GV", "ICONIQ Capital", "IDG Capital", "Intel Capital", "Inovia Capital", "Kapor Capital", "Lerer Hippeau", "M13", "Maveron", "Meritech Capital",
    "NFX", "Oak HC/FT", "Pantera Capital", "Paradigm", "Polychain Capital", "Prosus Ventures", "Sapphire Ventures", "SignalFire", "Sinovation Ventures",
    "Social Capital", "StartX", "Threshold Ventures", "Trinity Ventures", "Upfront Ventures", "Valor Equity Partners", "Venrock", "Vy Capital",
    "Wing VC", "Work-Bench", "XYZ Venture Capital", "Zetta Venture Partners", "Target Global", "Global Founders Capital", "Molten Ventures",
    "MMC Ventures", "Kima Ventures", "Bpifrance", "Eurazeo", "Daphni", "Elaia", "Isai", "Ventech", "Shorooq Partners", "STV", "Wamda Capital",
    "Flat6Labs", "TLcom Capital", "Norrsken22", "Quona Capital", "Capria Ventures", "Helion Venture Partners", "Peepul Capital",
    "Breakthrough Energy Ventures", "Lowercarbon Capital", "Energy Impact Partners", "ARCH Venture Partners", "Flagship Pioneering",
    "Polaris Partners", "Third Rock Ventures", "Versant Ventures", "5AM Ventures", "Salesforce Ventures", "Qualcomm Ventures", "Samsung Next",
    "Atlas Venture", "Space Capital", "Seraphim Space", "In-Q-Tel"];
  const names = HUBS.slice();
  for (const n of REST) if (!names.includes(n)) names.push(n);
  const H = HUBS.length, N = names.length;
  const slug = names.map((n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- graph structure ---------- */
  const edges = [], eset = new Set(), adj = Array.from({ length: N }, () => []);
  const parent = new Int16Array(N).fill(-1);
  function link(a, b) {
    if (a === b) return;
    const k = a < b ? a + "-" + b : b + "-" + a;
    if (eset.has(k)) return;
    eset.add(k); edges.push([a, b]); adj[a].push(b); adj[b].push(a);
  }
  const cluster = Array.from({ length: H }, () => []);
  for (let h = 0; h < H; h++) cluster[h].push(h);
  for (let i = H; i < N; i++) {
    const h = rnd() < 0.75 ? (rnd() * H) | 0 : ((rnd() * rnd()) * H) | 0; // uneven cluster sizes
    parent[i] = h; link(i, h); cluster[h].push(i);
  }
  for (let i = H; i < N; i++) {
    const c = cluster[parent[i]];
    if (rnd() < 0.4) link(i, c[(rnd() * c.length) | 0]);
    if (rnd() < 0.1) link(i, (rnd() * N) | 0);
  }
  for (let h = 0; h < H; h++) { link(h, (h + 1) % H); if (rnd() < 0.6) link(h, (rnd() * H) | 0); }
  const deg = adj.map((a) => a.length);

  /* ---------- precomputed 3D force layout (tall, dense cloud) ---------- */
  const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N);
  const VX = new Float32Array(N), VY = new Float32Array(N), VZ = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (i < H) {
      const a = rnd() * 6.283, u = rnd() * 2 - 1, r = Math.cbrt(rnd()) * 0.85, q = Math.sqrt(1 - u * u);
      X[i] = 210 * r * q * Math.cos(a); Y[i] = 340 * r * u; Z[i] = 210 * r * q * Math.sin(a);
    } else {
      const a = rnd() * 6.283, u = rnd() * 2 - 1, r = 15 + rnd() * 80, q = Math.sqrt(1 - u * u), pp = parent[i];
      X[i] = X[pp] + r * q * Math.cos(a); Y[i] = Y[pp] + r * u; Z[i] = Z[pp] + r * q * Math.sin(a);
    }
  }
  const ITER = 240;
  for (let it = 0; it < ITER; it++) {
    const a = Math.pow(1 - it / ITER, 1.4) * 0.9 + 0.06;
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = X[i] - X[j], dy = Y[i] - Y[j], dz = Z[i] - Z[j];
        let d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 62500) continue;
        d2 += 1;
        const K = i < H || j < H ? 160 : 36, k = (K / d2) * a;
        VX[i] += dx * k; VY[i] += dy * k; VZ[i] += dz * k; VX[j] -= dx * k; VY[j] -= dy * k; VZ[j] -= dz * k;
      }
    }
    for (let e = 0; e < edges.length; e++) {
      const A = edges[e][0], B = edges[e][1];
      const dx = X[B] - X[A], dy = Y[B] - Y[A], dz = Z[B] - Z[A], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01;
      const rest = A < H || B < H ? 36 : 28, f = ((d - rest) * 0.03 * a) / d;
      VX[A] += dx * f; VY[A] += dy * f; VZ[A] += dz * f; VX[B] -= dx * f; VY[B] -= dy * f; VZ[B] -= dz * f;
    }
    for (let i = 0; i < N; i++) {
      VX[i] -= X[i] * 0.004; VY[i] -= Y[i] * 0.0012; VZ[i] -= Z[i] * 0.004;
      VX[i] *= 0.55; VY[i] *= 0.55; VZ[i] *= 0.55; X[i] += VX[i]; Y[i] += VY[i]; Z[i] += VZ[i];
    }
  }
  /* extra web: link every node to its three nearest neighbours in 3D */
  for (let i = 0; i < N; i++) {
    let b1 = -1, b2 = -1, b3 = -1, d1 = 1e18, d2 = 1e18, d3 = 1e18;
    for (let j = 0; j < N; j++) {
      if (j === i) continue;
      const d = (X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2 + (Z[i] - Z[j]) ** 2;
      if (d < d1) { d3 = d2; b3 = b2; d2 = d1; b2 = b1; d1 = d; b1 = j; }
      else if (d < d2) { d3 = d2; b3 = b2; d2 = d; b2 = j; }
      else if (d < d3) { d3 = d; b3 = j; }
    }
    if (b1 >= 0 && d1 < 70 * 70) link(i, b1);
    if (b2 >= 0 && d2 < 80 * 80) link(i, b2);
    if (b3 >= 0 && d3 < 90 * 90) link(i, b3);
  }
  for (let i = 0; i < N; i++) deg[i] = adj[i].length;
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, cx = 0, cy = 0;
  for (let i = 0; i < N; i++) {
    minX = Math.min(minX, X[i]); maxX = Math.max(maxX, X[i]); minY = Math.min(minY, Y[i]); maxY = Math.max(maxY, Y[i]);
    cx += X[i]; cy += Y[i];
  }
  cx /= N; cy /= N;
  const bw = maxX - minX, bh = maxY - minY;

  /* per-node look */
  const phase = new Float32Array(N), speed = new Float32Array(N), ringed = new Uint8Array(N), heat = new Float32Array(N);
  for (let i = 0; i < N; i++) { phase[i] = rnd() * 6.283; speed[i] = 0.35 + rnd() * 0.5; ringed[i] = rnd() < 0.28 ? 1 : 0; }
  const rad = (i) => (i < H ? 5.2 : Math.min(1.7 + deg[i] * 0.28, 4.2));
  const px = new Float32Array(N), py = new Float32Array(N), dep = new Float32Array(N);

  /* ---------- scan path: random walk along edges ---------- */
  const path = [], seen = new Uint8Array(N);
  let cur = 0;
  for (let n = 0; n < N; n++) {
    path.push(cur); seen[cur] = 1;
    const c = adj[cur].filter((x) => !seen[x]);
    if (c.length) cur = pick(c);
    else {
      let best = -1, bd = 1e18;
      for (let j = 0; j < N; j++) if (!seen[j]) { const d = (X[j] - X[cur]) ** 2 + (Y[j] - Y[cur]) ** 2; if (d < bd) { bd = d; best = j; } }
      if (best < 0) break;
      cur = best;
    }
  }

  /* ---------- colours follow the page theme ---------- */
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:0;height:0";
  root.appendChild(probe);
  function rgb(v, fallback) {
    probe.style.color = "var(" + v + ")";
    const m = getComputedStyle(probe).color.match(/[\d.]+/g);
    return m && m.length >= 3 ? m.slice(0, 3).map(Number) : fallback;
  }
  let C = null;
  function readColors() {
    C = { ink: rgb("--fw-ink", [14, 36, 25]), acc: rgb("--fw-accent", [27, 107, 69]), neon: rgb("--fw-neon", [233, 255, 62]), paper: rgb("--fw-paper", [255, 255, 255]) };
  }
  const rgba = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  readColors();
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (hNodes) hNodes.textContent = N;

  /* ---------- card list (pooled rows) ---------- */
  const ROW = 46, POOL = 18, SLOT = 3;
  const rows = [];
  for (let s = 0; s < POOL; s++) {
    const r = document.createElement("div");
    r.className = "fw-row";
    r.innerHTML = '<span class="ic"></span><div class="tx"><div class="nm"></div><div class="ds"></div></div><span class="id"></span>';
    listEl.appendChild(r);
    rows.push({ el: r, ic: r.children[0], nm: r.querySelector(".nm"), ds: r.querySelector(".ds"), id: r.children[2], idx: null });
  }
  let listPos = 0;
  function layoutList() {
    const base = Math.floor(listPos);
    for (let s = 0; s < POOL; s++) {
      const idx = base - SLOT - 1 + s, r = rows[s];
      if (r.idx !== idx) {
        r.idx = idx;
        const n = path[((idx % N) + N) % N];
        r.nm.textContent = names[n];
        r.ds.textContent = (n < H ? "Hub" : "Firm") + " · " + deg[n] + " links";
        r.id.textContent = "#" + String(n + 1).padStart(3, "0");
        r.ic.className = n < H ? "ic hub" : "ic";
      }
      r.el.style.transform = "translateY(" + (idx - listPos + SLOT + 1) * ROW + "px)";
    }
  }
  scanEl.style.top = (SLOT + 1) * ROW + "px";

  /* ---------- log: describes the walk only ---------- */
  const clock = new Date();
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  function ts() {
    clock.setSeconds(clock.getSeconds() + 1 + ((rnd() * 3) | 0));
    return "[" + pad(clock.getHours()) + ":" + pad(clock.getMinutes()) + ":" + pad(clock.getSeconds()) + "]";
  }
  function addLine(html) {
    const d = document.createElement("div");
    d.innerHTML = '<span class="t">' + ts() + "</span> " + html;
    logEl.appendChild(d);
    while (logEl.children.length > 28) logEl.removeChild(logEl.firstChild);
  }
  function filler() {
    const r = rnd(), a = (rnd() * N) | 0;
    if (r < 0.45) { const b = adj[a].length ? pick(adj[a]) : a; addLine("edge #" + pad(a + 1, 3) + " &rarr; #" + pad(b + 1, 3)); }
    else if (r < 0.75) addLine("cluster " + pad(1 + ((rnd() * H) | 0)) + " &nbsp;<span class=\"a\">" + cluster[(rnd() * H) | 0].length + " nodes</span>");
    else addLine('<span class="s">skip &nbsp;' + esc(slug[a]) + "</span>");
  }
  function logActive(n) {
    if (n < H) addLine('<span class="h">hub #' + pad(n + 1, 3) + " " + esc(slug[n]) + "</span>");
    else if (rnd() < 0.35) addLine('<span class="h">#' + pad(n + 1, 3) + " " + esc(slug[n]) + "</span>");
    addLine("hop &nbsp;<span class=\"a\">links " + deg[n] + "</span>");
  }

  /* ---------- canvas ---------- */
  let W = 0, Hh = 0, dpr = 1, fit = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = host.clientWidth; Hh = host.clientHeight;
    if (!W || !Hh) return;
    cv.width = W * dpr; cv.height = Hh * dpr;
    fit = Math.min(W / bw, Hh / bh) * 0.92;
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const cam = { x: cx, y: cy, z: 1 };
  let ai = 0, stepAt = performance.now();
  const hop = { from: path[0], to: path[0], t: 0 };
  function advance(now) {
    const prev = path[ai % N]; ai++; stepAt = now;
    const n = path[ai % N];
    heat[n] = 1; hop.from = prev; hop.to = n; hop.t = now;
    if (hActive) hActive.textContent = names[n];
    logActive(n);
  }
  heat[path[0]] = 1;
  if (hActive) hActive.textContent = names[path[0]];
  for (let i = 0; i < 10; i++) filler();

  let lastFiller = 0, running = false, raf = 0;
  function frame(now) {
    raf = 0;
    if (!running) return;
    if (!W || !Hh) { raf = requestAnimationFrame(frame); return; }
    const t = now / 1000, STEP = reduce ? 3000 : 240;
    if (now - stepAt > STEP) advance(now);
    const an = path[ai % N];

    listPos += (ai - listPos) * 0.2; layoutList();
    if (now - lastFiller > (reduce ? 900 : 110)) { lastFiller = now; filler(); }

    /* positions: 3D wobble, slow rotation, perspective */
    const amp = reduce ? 0 : 3.2, th = reduce ? 0 : t * 0.07, ct = Math.cos(th), st = Math.sin(th), FOC = 700;
    for (let i = 0; i < N; i++) {
      const wx = X[i] + Math.sin(t * speed[i] + phase[i]) * amp,
        wy = Y[i] + Math.cos(t * speed[i] * 0.8 + phase[i] * 1.3) * amp,
        wz = Z[i] + Math.sin(t * speed[i] * 0.7 + phase[i] * 0.7) * amp;
      const rx = wx * ct + wz * st, rz = -wx * st + wz * ct, sc = FOC / (FOC - rz);
      px[i] = rx * sc; py[i] = wy * sc; dep[i] = sc;
    }

    /* camera */
    const k = 0.06;
    const tx = cx + (px[an] - cx) * 0.55 + Math.sin(t * 0.17) * 14, ty = cy + (py[an] - cy) * 0.55 + Math.cos(t * 0.13) * 14;
    const tz = fit * (1.3 + Math.sin(t * 0.11) * 0.06);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k;
    const sx = (x) => (x - cam.x) * cam.z + W / 2, sy = (y) => (y - cam.y) * cam.z + Hh / 2;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, Hh);

    /* edges in three depth buckets: far, mid, near */
    const pb = [new Path2D(), new Path2D(), new Path2D()];
    for (let e = 0; e < edges.length; e++) {
      const a = edges[e][0], b = edges[e][1];
      if (a === an || b === an) continue;
      const dd = (dep[a] + dep[b]) * 0.5, bi = dd < 0.98 ? 0 : dd < 1.16 ? 1 : 2;
      pb[bi].moveTo(sx(px[a]), sy(py[a])); pb[bi].lineTo(sx(px[b]), sy(py[b]));
    }
    ctx.lineWidth = 0.45; ctx.strokeStyle = rgba(C.ink, 0.1); ctx.stroke(pb[0]);
    ctx.lineWidth = 0.55; ctx.strokeStyle = rgba(C.ink, 0.2); ctx.stroke(pb[1]);
    ctx.lineWidth = 0.8; ctx.strokeStyle = rgba(C.ink, 0.34); ctx.stroke(pb[2]);

    /* active edges */
    ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(C.acc, 0.75); ctx.beginPath();
    for (const b of adj[an]) { ctx.moveTo(sx(px[an]), sy(py[an])); ctx.lineTo(sx(px[b]), sy(py[b])); }
    ctx.stroke();

    /* travelling signal dots */
    const ph = (now - stepAt) / 220;
    if (ph < 1) {
      ctx.fillStyle = rgba(C.acc, 1);
      for (const b of adj[an]) {
        const x = px[an] + (px[b] - px[an]) * ph, y = py[an] + (py[b] - py[an]) * ph;
        ctx.beginPath(); ctx.arc(sx(x), sy(y), 1.8, 0, 6.283); ctx.fill();
      }
    }
    /* hop line from the previous node */
    const hp = Math.min((now - hop.t) / 200, 1);
    if (hop.from !== hop.to) {
      ctx.strokeStyle = rgba(C.acc, 0.5 * (1 - hp) + 0.1); ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(sx(px[hop.from]), sy(py[hop.from])); ctx.lineTo(sx(px[hop.to]), sy(py[hop.to])); ctx.stroke(); ctx.setLineDash([]);
    }

    /* nodes: far pass then near pass, depth-scaled and faded */
    const zf = Math.min(cam.z / fit, 1.9) * 0.9;
    for (let i = 0; i < N; i++) if (heat[i] > 0) heat[i] = Math.max(0, heat[i] - 0.015);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < N; i++) {
        const dv = dep[i];
        if (dv >= 1.0 !== (pass === 1)) continue;
        const x = sx(px[i]), y = sy(py[i]);
        if (x < -20 || x > W + 20 || y < -20 || y > Hh + 20) continue;
        const df = Math.max(0.25, Math.min(1, (dv - 0.78) / 0.5)), r = (rad(i) * zf * 0.62 + 0.3) * dv, h = heat[i];
        if (df < 0.6 && h < 0.02) { ctx.fillStyle = rgba(C.ink, 0.05); ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 6.283); ctx.fill(); }
        if (h > 0.02) { ctx.fillStyle = rgba(C.acc, 0.25 + 0.75 * h); ctx.beginPath(); ctx.arc(x, y, r + h * 1.5, 0, 6.283); ctx.fill(); }
        else if (ringed[i]) { ctx.strokeStyle = rgba(C.ink, 0.7 * df); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke(); }
        else { ctx.fillStyle = i < H ? rgba(C.ink, 0.92 * df) : rgba(C.ink, 0.62 * df); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
      }
    }

    /* hub labels */
    ctx.textBaseline = "alphabetic";
    ctx.font = "600 10px 'DM Sans', sans-serif";
    ctx.fillStyle = rgba(C.ink, 0.8);
    for (let i = 0; i < H; i++) {
      if (i === an) continue;
      const x = sx(px[i]), y = sy(py[i]);
      if (x < 0 || x > W || y < 0 || y > Hh || dep[i] < 0.85) continue;
      ctx.fillText(names[i], x + 8, y + 3);
    }

    /* active node: pulse, crosshair, neon core with an ink ring, name tag */
    {
      const x = sx(px[an]), y = sy(py[an]), age = (now - stepAt) / 1000;
      for (let k2 = 0; k2 < 2; k2++) {
        const p = (age * 5 + k2 * 0.5) % 1;
        ctx.strokeStyle = rgba(C.acc, 0.55 * (1 - p)); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, 6 + p * 34, 0, 6.283); ctx.stroke();
      }
      ctx.strokeStyle = rgba(C.acc, 0.45); ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
      ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
      ctx.stroke();
      ctx.fillStyle = rgba(C.neon, 1); ctx.strokeStyle = rgba(C.ink, 1); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 4.8, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.font = "600 11px 'DM Sans', sans-serif";
      const label = names[an], tw = ctx.measureText(label).width, bx = x + 14, by = y + 10;
      ctx.fillStyle = rgba(C.ink, 1); ctx.fillRect(bx, by, tw + 14, 19);
      ctx.fillStyle = rgba(C.paper, 1); ctx.fillText(label, bx + 7, by + 13);
      if (hPos) hPos.textContent = "x " + (px[an] | 0) + " · y " + (py[an] | 0) + " · links " + deg[an];
    }
    raf = requestAnimationFrame(frame);
  }

  /* run only while the panel is on screen */
  function start() { if (running) return; running = true; stepAt = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? start() : stop())); }, { threshold: 0.05 }).observe(root);
  } else start();
})();
