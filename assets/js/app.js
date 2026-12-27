/* Souvik Mitra portfolio: interactions and live demos. Data: assets/js/data.js (exported from project outputs). */
(() => {
"use strict";
const D = window.PORTFOLIO_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const C = { cyan: "#22d3ee", violet: "#a78bfa", indigo: "#818cf8", coral: "#fb7185", green: "#34d399", amber: "#fbbf24",
  muted: "#94a3b8", dim: "#64748b", grid: "rgba(148,163,184,.10)", text: "#e8eef7" };
const pct = (v, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d) + "%";
const money = v => "$" + Math.round(v / 1000) + "k";
const signCls = (el, v) => { el.classList.toggle("pos", v > 0.05); el.classList.toggle("neg", v < -0.05); };
const fillRange = el => { const p = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty("--fill", p + "%"); };

/* ---------- chart defaults ---------- */
if (window.Chart) {
  Chart.defaults.color = C.muted;
  Chart.defaults.font.family = "Inter, 'Segoe UI', system-ui, sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.borderColor = C.grid;
  Chart.defaults.plugins.legend.labels.boxWidth = 12;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Object.assign(Chart.defaults.plugins.tooltip, { backgroundColor: "rgba(7,11,20,.95)", borderColor: "rgba(148,163,184,.25)", borderWidth: 1,
    padding: 10, titleColor: C.text, bodyColor: C.text, cornerRadius: 10, displayColors: true });
  Chart.defaults.maintainAspectRatio = false;
}
const gradFill = (ctx, a, b) => { const g = ctx.createLinearGradient(0, 0, 0, ctx.canvas.clientHeight || 300); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

/* ---------- nav, progress, active links ---------- */
const nav = $("#nav"), bar = $("#progress");
const onScroll = () => {
  const h = document.documentElement; const y = h.scrollTop;
  bar.style.width = (y / (h.scrollHeight - h.clientHeight) * 100) + "%";
  nav.classList.toggle("solid", y > 30);
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const links = $$("#menu a[href^='#']");
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
["playground", "projects", "experience", "skills", "contact"].forEach(id => secObs.observe(document.getElementById(id)));
$("#burger").addEventListener("click", e => { $("#menu").classList.toggle("open"); e.currentTarget.classList.toggle("x"); });
links.forEach(a => a.addEventListener("click", () => { $("#menu").classList.remove("open"); $("#burger").classList.remove("x"); }));

/* ---------- typed headline ---------- */
(() => {
  const el = $("#typed"); const words = ["set prices", "forecast demand", "price risk", "test ideas", "find the profit"];
  if (reduced) return;
  let w = 0, i = words[0].length, del = true;
  const tick = () => {
    const word = words[w];
    if (del) { i--; if (i === 0) { del = false; w = (w + 1) % words.length; } }
    else { i++; if (i === words[w].length) { del = true; el.textContent = words[w]; return setTimeout(tick, 2200); } }
    el.textContent = (del ? word : words[w]).slice(0, i) || "\u200b";
    setTimeout(tick, del ? 45 : 85);
  };
  setTimeout(tick, 2600);
})();

/* ---------- counters + reveal ---------- */
const countUp = el => {
  const to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || ""; const t0 = performance.now(), dur = 1600;
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (to * e).toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (k < 1) requestAnimationFrame(step); };
  reduced ? (el.textContent = to.toLocaleString("en-GB") + suf) : requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.dataset.count) countUp(e.target);
  io.unobserve(e.target);
}), { threshold: .15 });
const watchReveal = () => $$(".reveal:not(.in), [data-count]").forEach(el => io.observe(el));

/* ---------- hero canvas: constellation + self-drawing forecast ---------- */
(() => {
  const cv = $("#heroCanvas"), ctx = cv.getContext("2d");
  let W, H, dpr, pts = [], series = [], prog = 0, hold = 0, mouse = { x: -999, y: -999 }, visible = true;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, W * H / 16000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
    makeSeries();
  };
  const makeSeries = () => {
    const n = 120, x0 = W * (W < 760 ? .05 : W < 1100 ? .45 : .56), x1 = W * .97, base = H * (W < 760 ? .8 : .6), amp = H * .06;
    let level = 0, ph = Math.random() * 6; series = [];
    for (let i = 0; i < n; i++) {
      level += (Math.random() - .42) * 2.4;
      const y = base - level * 2.2 - Math.sin(i / 12 * Math.PI * 2 + ph) * amp - (i % 12 === 10 ? amp * 1.2 : 0) + (Math.random() - .5) * 8;
      series.push({ x: x0 + (x1 - x0) * i / (n - 1), y });
    }
    prog = 0; hold = 0;
  };
  cv.parentElement.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(es => { const was = visible; visible = es[0].isIntersecting; if (visible && !was) { last = 0; requestAnimationFrame(frame); } }).observe(cv);
  const split = .72;
  let last = 0;
  function frame(ts) {
    if (!visible) return;
    const dt = last ? Math.min(100, ts - last) : 16; last = ts;
    ctx.clearRect(0, 0, W, H);
    // constellation
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, dm = Math.hypot(dx, dy);
      if (dm < 160) { p.x += dx * .004; p.y += dy * .004; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { ctx.strokeStyle = `rgba(129,140,248,${(1 - d / 120) * .18})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 160) { ctx.strokeStyle = `rgba(34,211,238,${(1 - md / 160) * .45})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = "rgba(148,163,184,.45)"; ctx.beginPath(); ctx.arc(a.x, a.y, 1.4, 0, 7); ctx.fill();
    }
    // series
    const n = series.length, shown = Math.floor(prog), k = Math.floor(n * split);
    if (shown > k) { // forecast band
      ctx.beginPath();
      for (let i = k; i <= Math.min(shown, n - 1); i++) { const w = (i - k) * 1.1; ctx.lineTo(series[i].x, series[i].y - 6 - w); }
      for (let i = Math.min(shown, n - 1); i >= k; i--) { const w = (i - k) * 1.1; ctx.lineTo(series[i].x, series[i].y + 6 + w); }
      ctx.closePath(); ctx.fillStyle = "rgba(167,139,250,.13)"; ctx.fill();
    }
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(34,211,238,.7)"; ctx.shadowBlur = 14; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.4; ctx.setLineDash([]);
    ctx.beginPath(); for (let i = 0; i <= Math.min(shown, k); i++) ctx.lineTo(series[i].x, series[i].y); ctx.stroke();
    if (shown > k) {
      ctx.shadowColor = "rgba(167,139,250,.7)"; ctx.strokeStyle = C.violet; ctx.setLineDash([7, 6]);
      ctx.beginPath(); for (let i = k; i <= Math.min(shown, n - 1); i++) ctx.lineTo(series[i].x, series[i].y); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.shadowBlur = 0;
    const head = series[Math.min(shown, n - 1)];
    if (head) { ctx.fillStyle = shown > k ? C.violet : C.cyan; ctx.beginPath(); ctx.arc(head.x, head.y, 4, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(head.x, head.y, 9, 0, 7); ctx.stroke(); }
    if (series[k] && shown >= k) {
      ctx.strokeStyle = "rgba(148,163,184,.25)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(series[k].x, H * .3); ctx.lineTo(series[k].x, H * .85); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(148,163,184,.6)"; ctx.font = "11px JetBrains Mono, monospace"; ctx.fillText("forecast →", series[k].x + 8, H * .3 + 10);
    }
    if (prog < n - 1) prog += reduced ? n : dt * n / 4500; else if ((hold += dt) > 4000) makeSeries();
    requestAnimationFrame(frame);
  }
  addEventListener("resize", () => { clearTimeout(cv._t); cv._t = setTimeout(resize, 150); });
  resize(); requestAnimationFrame(frame);
})();

/* ---------- tabs (lazy-init demos) ---------- */
const inits = {}, done = {};
const showTab = name => {
  $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  $$(".panel").forEach(p => p.classList.toggle("active", p.id === "panel-" + name));
  if (!done[name] && inits[name]) { done[name] = true; inits[name](); }
};
$$(".tab").forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
const seg = (root, cb) => $$("button", root).forEach(b => b.addEventListener("click", () => {
  $$("button", root).forEach(x => x.classList.toggle("on", x === b)); cb(b);
}));

/* ---------- 1. price optimiser ---------- */
inits.price = () => {
  const sel = $("#pProduct"), ch = $("#pChange"), cost = $("#pCost"); let mode = "controlled";
  D.products.forEach((p, i) => sel.add(new Option(`${p.name}  (e = ${p.e.toFixed(2).replace("-", "−")})`, i)));
  const xs = Array.from({ length: 41 }, (_, i) => i - 20);
  const chart = new Chart($("#pChart"), {
    type: "line",
    data: { labels: xs.map(x => (x > 0 ? "+" : "") + x + "%"), datasets: [
      { label: "Profit change", data: [], borderColor: C.cyan, borderWidth: 2.5, tension: .35, pointRadius: 0, fill: "origin",
        backgroundColor: c => gradFill(c.chart.ctx, "rgba(34,211,238,.25)", "rgba(34,211,238,0)") },
      { label: "Revenue change", data: [], borderColor: C.violet, borderWidth: 1.8, borderDash: [6, 5], tension: .35, pointRadius: 0 },
      { label: "Your price", data: [], type: "scatter", pointRadius: 8, pointBackgroundColor: "#fff", pointBorderColor: C.cyan, pointBorderWidth: 4 },
      { label: "Best price", data: [], type: "scatter", pointStyle: "star", pointRadius: 12, pointBorderWidth: 2.5, pointBorderColor: C.amber, pointBackgroundColor: C.amber }
    ] },
    options: { animation: { duration: 350 }, interaction: { mode: "index", intersect: false },
      scales: { y: { ticks: { callback: v => v + "%" }, title: { display: true, text: "Change vs today" } },
        x: { ticks: { maxTicksLimit: 9 }, title: { display: true, text: "Price change" } } },
      plugins: { tooltip: { callbacks: { label: c => c.dataset.type === "scatter" ? null : `${c.dataset.label}: ${pct(c.parsed.y)}` } } } }
  });
  const update = () => {
    [ch, cost].forEach(fillRange);
    const p = D.products[sel.value], e = mode === "naive" ? -0.8 : p.e, c = cost.value / 100, x = ch.value / 100;
    const f = x => { const u = Math.pow(1 + x, e); return { u: (u - 1) * 100, r: ((1 + x) * u - 1) * 100, pr: (((1 + x) - c) * u / (1 - c) - 1) * 100 }; };
    const cur = f(x), curve = xs.map(v => f(v / 100));
    let best = 0; curve.forEach((v, i) => { if (v.pr > curve[best].pr) best = i; });
    $("#pChangeOut").textContent = (ch.value > 0 ? "+" : "") + ch.value + "%";
    $("#pCostOut").textContent = cost.value + "%";
    $("#pE").textContent = e.toFixed(2).replace("-", "−");
    [["#pUnits", cur.u], ["#pRev", cur.r], ["#pProfit", cur.pr]].forEach(([id, v]) => { const el = $(id); el.textContent = pct(v); signCls(el, v); });
    chart.data.datasets[0].data = curve.map(v => v.pr);
    chart.data.datasets[1].data = curve.map(v => v.r);
    chart.data.datasets[2].data = xs.map((v, i) => i === +ch.value + 20 ? cur.pr : null);
    chart.data.datasets[3].data = xs.map((v, i) => i === best ? curve[best].pr : null);
    chart.update();
    const bx = xs[best];
    $("#pHint").innerHTML = mode === "naive"
      ? `With the <b>naive −0.8</b>, demand looks insensitive, so the "best" move is <b>${bx > 0 ? "+" : bx < 0 ? "−" : ""}${Math.abs(bx)}%</b>. Switch to the controlled estimate to see why that's dangerous.`
      : `Controlled elasticity <b>${p.e.toFixed(2).replace("-", "−")}</b> (95% CI ${p.lo.toFixed(1).replace("-", "−")} to ${p.hi.toFixed(1).replace("-", "−")}). At a ${cost.value}% cost ratio the most profitable move is <b>${bx > 0 ? "+" : bx < 0 ? "−" : ""}${Math.abs(bx)}%</b>. My live recommendations cap moves at ±10%.`;
  };
  [sel, ch, cost].forEach(el => el.addEventListener("input", update));
  seg($("#pMode"), b => { mode = b.dataset.mode; update(); });
  update();
};

/* ---------- 2. insurance risk ---------- */
inits.risk = () => {
  const order = {
    BonusMalusBand: ["50", "51-60", "61-70", "71-80", "81-90", "91-100", "101+"],
    DrivAgeBand: ["18-21", "22-25", "26-30", "31-40", "41-50", "51-60", "61-70", "71+"],
    VehAgeBand: ["0", "1-2", "3-5", "6-10", "11-15", "16+"],
    VehPowerBand: ["4", "5", "6", "7", "8", "9", "10", "11", "12"],
    VehGas: ["Regular", "Diesel"], Area: ["A", "B", "C", "D", "E", "F"] };
  const label = { BonusMalusBand: "Bonus-malus score", DrivAgeBand: "Driver age", VehAgeBand: "Vehicle age (years)",
    VehPowerBand: "Vehicle power band", VehGas: "Fuel", Area: "Area density (A rural → F urban)" };
  const short = { BonusMalusBand: "Bonus-malus", DrivAgeBand: "Driver age", VehAgeBand: "Vehicle age", VehPowerBand: "Power", VehGas: "Fuel", Area: "Area" };
  const rel = {}; Object.entries(D.rel).forEach(([k, arr]) => { rel[k] = Object.fromEntries(arr); });
  const base = Object.fromEntries(Object.keys(order).map(k => [k, order[k].find(l => rel[k][l] === 1)]));
  const box = $("#riskControls");
  Object.keys(order).forEach(k => {
    const lab = document.createElement("label"); lab.textContent = label[k];
    const s = document.createElement("select"); s.dataset.k = k;
    order[k].forEach(l => s.add(new Option(`${l}  (${rel[k][l].toFixed(2)}×)`, l)));
    s.value = base[k]; lab.appendChild(s); box.appendChild(lab);
    s.addEventListener("input", update);
  });
  let cur = [];
  const chart = new Chart($("#riskChart"), {
    type: "bar",
    data: { labels: Object.keys(order).map(k => short[k]), datasets: [{ data: [], borderRadius: 6, barThickness: 18 }] },
    options: { indexAxis: "y", animation: { duration: 450 },
      scales: { x: { type: "logarithmic", min: .5, max: 10, ticks: { callback: v => [0.5, 1, 2, 5, 10].includes(+v) ? v + "×" : "" },
        grid: { color: c => c.tick.value === 1 ? "rgba(148,163,184,.5)" : C.grid } }, y: { grid: { display: false } } },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${cur[c.dataIndex].toFixed(2)}× claim frequency` } } } }
  });
  function update() {
    const vals = $$("select", box).map(s => rel[s.dataset.k][s.value]);
    const m = vals.reduce((a, b) => a * b, 1);
    const el = $("#riskMult"); el.textContent = m.toFixed(2) + "×";
    el.style.color = m < .9 ? C.green : m < 2 ? C.text : m < 5 ? C.amber : C.coral;
    const pos = (Math.log(Math.min(Math.max(m, .25), 16)) - Math.log(.25)) / (Math.log(16) - Math.log(.25));
    $("#riskFill").style.width = Math.max(4, pos * 100) + "%";
    $("#riskFill").style.backgroundPosition = (pos * 100) + "% 0";
    cur = vals; chart.data.datasets[0].data = vals.map(v => [1, v]);
    chart.data.datasets[0].backgroundColor = vals.map(v => v > 1.02 ? "rgba(251,113,133,.85)" : v < .98 ? "rgba(52,211,153,.85)" : "rgba(148,163,184,.6)");
    chart.update();
  }
  $("#riskReset").addEventListener("click", () => { $$("select", box).forEach(s => (s.value = base[s.dataset.k])); update(); });
  // start with an interesting driver
  $$("select", box).forEach(s => { if (s.dataset.k === "DrivAgeBand") s.value = "18-21"; if (s.dataset.k === "BonusMalusBand") s.value = "71-80"; });
  update();
};

/* ---------- 3. retail forecast ---------- */
inits.forecast = () => {
  const sel = $("#fSector"); let meas = "volume_index";
  Object.entries(D.forecast).forEach(([k, v]) => sel.add(new Option(v.name, k)));
  const names = { ensemble: "Ensemble", ets: "ETS", sarima: "SARIMA", theta: "Theta", seasonal_naive: "Seasonal naive" };
  const chart = new Chart($("#fChart"), {
    type: "line", data: { labels: [], datasets: [
      { label: "95% interval", data: [], borderWidth: 0, pointRadius: 0, fill: "+1", backgroundColor: "rgba(167,139,250,.12)" },
      { label: "lo95", data: [], borderWidth: 0, pointRadius: 0 },
      { label: "80% interval", data: [], borderWidth: 0, pointRadius: 0, fill: "+1", backgroundColor: "rgba(167,139,250,.24)" },
      { label: "lo80", data: [], borderWidth: 0, pointRadius: 0 },
      { label: "Forecast", data: [], borderColor: C.violet, borderWidth: 2.4, borderDash: [6, 4], pointRadius: 0, tension: .25 },
      { label: "Actual (ONS)", data: [], borderColor: C.cyan, borderWidth: 2, pointRadius: 0, tension: .25, fill: "origin",
        backgroundColor: c => gradFill(c.chart.ctx, "rgba(34,211,238,.18)", "rgba(34,211,238,0)") }
    ] },
    options: { animation: { duration: 600 }, interaction: { mode: "index", intersect: false }, spanGaps: false,
      scales: { x: { ticks: { maxTicksLimit: 11, autoSkip: true } }, y: { title: { display: true, text: "Index" } } },
      plugins: { legend: { labels: { filter: i => !i.text.startsWith("lo") } },
        tooltip: { filter: i => !i.dataset.label.startsWith("lo") && i.raw != null,
          callbacks: { label: c => `${c.dataset.label}: ${(+c.raw).toFixed(1)}` } } } }
  });
  const update = () => {
    const raw = D.forecast[sel.value][meas], cut = Math.max(0, raw.hist_m.indexOf("2019-01"));
    const s = { ...raw, hist: raw.hist.slice(cut), hist_m: raw.hist_m.slice(cut) }, nh = s.hist.length, nf = s.fc.length;
    const pad = (arr, lead) => [...Array(lead).fill(null), ...arr];
    const last = s.hist[nh - 1];
    const join = arr => pad([last, ...arr], nh - 1);
    chart.data.labels = [...s.hist_m, ...s.fc_m];
    chart.data.datasets[0].data = join(s.hi95); chart.data.datasets[1].data = join(s.lo95);
    chart.data.datasets[2].data = join(s.hi80); chart.data.datasets[3].data = join(s.lo80);
    chart.data.datasets[4].data = join(s.fc);
    chart.data.datasets[5].data = [...s.hist, ...Array(nf).fill(null)];
    chart.update();
    const g = $("#fGrowth"); g.textContent = pct(s.growth); signCls(g, s.growth);
    $("#fRange").textContent = `80% range: ${pct(s.glo)} to ${pct(s.ghi)}`;
    $("#fModel").textContent = names[s.model] || s.model;
    $("#fMape").textContent = s.mape.toFixed(2) + "%";
    const imp = (1 - s.mape / s.naive_mape) * 100;
    $("#fNaive").textContent = `Seasonal-naive benchmark: ${s.naive_mape.toFixed(2)}% (${imp >= 0 ? Math.round(imp) + "% less error" : "benchmark wins"})`;
  };
  sel.addEventListener("input", update);
  seg($("#fMeasure"), b => { meas = b.dataset.m; update(); });
  update();
};

/* ---------- 4. churn ---------- */
inits.churn = () => {
  const s = D.churn_sens, sl = $("#cSave");
  const chart = new Chart($("#cChart"), {
    data: { labels: s.save_rate.map(v => Math.round(v * 100) + "%"), datasets: [
      { type: "bar", label: "Annual profit", data: s.profit_whole_base, yAxisID: "y", borderRadius: 8, order: 2 },
      { type: "line", label: "Share contacted", data: s.share_contacted.map(v => v * 100), yAxisID: "y2", borderColor: C.violet, borderWidth: 2.4,
        pointRadius: 5, pointBackgroundColor: C.violet, tension: .3, order: 1 }
    ] },
    options: { animation: { duration: 400 }, interaction: { mode: "index", intersect: false },
      scales: { y: { ticks: { callback: v => "$" + v / 1000 + "k" }, title: { display: true, text: "Profit" } },
        y2: { position: "right", min: 0, max: 60, grid: { display: false }, ticks: { callback: v => v + "%" }, title: { display: true, text: "Contacted" } },
        x: { title: { display: true, text: "Save rate" }, grid: { display: false } } },
      plugins: { tooltip: { callbacks: { label: c => c.datasetIndex === 0 ? `Profit: ${money(c.raw)}` : `Contacted: ${c.raw.toFixed(0)}%` } } } }
  });
  const strat = $("#cStrat"), mx = Math.max(...D.churn_strat.map(x => x[1]));
  const nice = { "Model: expected-value targeting": "Model-picked customers" };
  strat.innerHTML = D.churn_strat.slice().sort((a, b) => b[1] - a[1]).map((x, i) =>
    `<div class="strat-row ${i === 0 ? "best" : ""}"><span>${nice[x[0]] || x[0]}</span><div class="bar"><i data-w="${x[1] / mx * 100}"></i></div><b>${money(x[1])}</b></div>`).join("");
  requestAnimationFrame(() => $$("i", strat).forEach(i => (i.style.width = i.dataset.w + "%")));
  const update = () => {
    fillRange(sl); const i = +sl.value;
    $("#cSaveOut").textContent = Math.round(s.save_rate[i] * 100) + "%";
    $("#cShare").textContent = Math.round(s.share_contacted[i] * 100) + "% of customers";
    $("#cProfit").textContent = money(s.profit_whole_base[i]);
    chart.data.datasets[0].backgroundColor = s.save_rate.map((_, j) => j === i ? C.cyan : "rgba(148,163,184,.25)");
    chart.update();
  };
  sl.addEventListener("input", update); update();
};

/* ---------- 5. A/B lab ---------- */
inits.ab = () => {
  const nEl = $("#abN"), base = $("#abBase"), lift = $("#abLift");
  const chart = new Chart($("#abChart"), {
    type: "line", data: { labels: [], datasets: [
      { label: "Peek 20× and stop early", data: [], borderColor: C.coral, borderWidth: 2.5, pointRadius: 0, tension: .2, fill: "origin",
        backgroundColor: c => gradFill(c.chart.ctx, "rgba(251,113,133,.22)", "rgba(251,113,133,0)") },
      { label: "Test once at the end", data: [], borderColor: C.cyan, borderWidth: 2.5, pointRadius: 0, tension: .2 },
      { label: "Promised 5%", data: [], borderColor: C.muted, borderWidth: 1.5, borderDash: [6, 5], pointRadius: 0 }
    ] },
    options: { animation: false, interaction: { mode: "index", intersect: false },
      scales: { y: { min: 0, max: 40, ticks: { callback: v => v + "%" }, title: { display: true, text: "False-positive rate" } },
        x: { title: { display: true, text: "Simulated tests completed" }, ticks: { maxTicksLimit: 8 } } },
      plugins: { tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw.toFixed(1)}%` } } } }
  });
  const sim = () => {
    const N = +nEl.value, p = .19, block = 1000, looks = 20, btn = $("#abRun");
    btn.disabled = true; btn.textContent = "Running…";
    let t = 0, once = 0, peek = 0; const L = [], A = [], B = [], F = [];
    chart.data.labels = L; chart.data.datasets[0].data = A; chart.data.datasets[1].data = B; chart.data.datasets[2].data = F;
    const one = () => {
      let xa = 0, xb = 0, hit = false, n = 0, z = 0;
      for (let l = 1; l <= looks; l++) {
        for (let i = 0; i < block; i++) { if (Math.random() < p) xa++; if (Math.random() < p) xb++; }
        n += block; const pp = (xa + xb) / (2 * n); z = (xb - xa) / n / Math.sqrt(pp * (1 - pp) * 2 / n);
        if (Math.abs(z) > 1.96) hit = true;
      }
      return [Math.abs(z) > 1.96, hit];
    };
    const step = () => {
      const k = Math.min(N, t + Math.max(4, Math.round(N / 90)));
      for (; t < k; ) { const [a, b] = one(); t++; once += a; peek += b;
        L.push(t); A.push(peek / t * 100); B.push(once / t * 100); F.push(5); }
      chart.update();
      $("#abOnce").textContent = (once / t * 100).toFixed(1) + "%";
      $("#abPeek").textContent = (peek / t * 100).toFixed(1) + "%";
      if (t < N) requestAnimationFrame(step);
      else { btn.disabled = false; btn.textContent = "↻ Run again"; }
    };
    requestAnimationFrame(step);
  };
  const calc = () => {
    [nEl, base, lift].forEach(fillRange);
    $("#abNOut").textContent = nEl.value;
    const p = base.value / 100, d = lift.value / 10000;
    $("#abBaseOut").textContent = base.value + "%";
    $("#abLiftOut").textContent = (lift.value / 100).toFixed(2) + " pp";
    const n = Math.ceil(2 * p * (1 - p) * Math.pow(1.959964 + 0.841621, 2) / (d * d));
    $("#abNeed").textContent = n.toLocaleString("en-GB");
  };
  [nEl, base, lift].forEach(el => el.addEventListener("input", calc));
  $("#abRun").addEventListener("click", sim);
  calc(); sim();
};

/* ---------- 6. stamp duty ---------- */
inits.stamp = () => {
  const cols = [C.green, C.cyan, C.violet, C.coral];
  const bands = Object.keys(D.stamp.bands);
  const nice = b => b.replace(/^\d\.\s*/, "");
  const aprIdx = D.stamp.months.indexOf("2025-04");
  const vline = { id: "vline", afterDatasetsDraw(ch) {
    const x = ch.scales.x.getPixelForValue(aprIdx) - (ch.scales.x.getPixelForValue(1) - ch.scales.x.getPixelForValue(0)) / 2, { top, bottom } = ch.chartArea, ctx = ch.ctx;
    ctx.save(); ctx.strokeStyle = "rgba(251,191,36,.8)"; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.amber; ctx.font = "600 11px Inter, sans-serif"; ctx.fillText("1 Apr 2025: tax rises", x + 6, top + 14); ctx.restore(); } };
  const chart = new Chart($("#sChart"), {
    type: "line",
    data: { labels: D.stamp.months, datasets: bands.map((b, i) => ({ label: nice(b), data: D.stamp.bands[b], borderColor: cols[i], backgroundColor: cols[i],
      borderWidth: i === 3 ? 3 : 2, pointRadius: 2.5, pointHoverRadius: 6, tension: .3 })) },
    options: { animation: { duration: 900 }, interaction: { mode: "index", intersect: false },
      scales: { y: { ticks: { callback: v => (v > 0 ? "+" : "") + v + "%" }, title: { display: true, text: "Completions vs same month last year" },
        grid: { color: c => c.tick.value === 0 ? "rgba(148,163,184,.45)" : C.grid } }, x: { ticks: { maxTicksLimit: 12 } } },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${pct(c.raw, 0)}` } } } },
    plugins: [vline]
  });
  const box = $("#sBands");
  bands.forEach((b, i) => {
    const btn = document.createElement("button"); btn.className = "chip on";
    btn.innerHTML = `<span class="sw" style="background:${cols[i]}"></span>${nice(b)}`;
    btn.addEventListener("click", () => { const vis = chart.isDatasetVisible(i); chart.setDatasetVisibility(i, !vis); btn.classList.toggle("off", vis); chart.update(); });
    box.appendChild(btn);
  });
};

/* ---------- projects ---------- */
const P = [
  { id: "glm", title: "Motor Insurance Pricing: GLM vs GBM", cat: "Pricing & insurance", f: ["pricing", "ml"], img: "insurance-pricing.png", tag: "Featured",
    short: "Frequency and severity GLMs on 678k real policies, with a rating-factor table and a LightGBM challenger.",
    big: ["10%", "better risk ranking from the GBM challenger"],
    summary: "How should a motor insurer price each driver? I built the standard actuarial tariff (Poisson frequency × Gamma severity GLMs) on the public French MTPL dataset and challenged it with gradient boosting to find where the tariff misprices.",
    stats: [["678k", "policies"], ["0.325 vs 0.296", "Gini: GBM vs GLM"], ["7.9×", "claim frequency, worst vs best bonus-malus"]],
    bullets: ["Poisson GLM with exposure offset for claim frequency; Gamma GLM for capped severity", "Rating-factor relativity table with 95% confidence intervals", "Actual-vs-expected, lift, double-lift and Lorenz/Gini diagnostics", "LightGBM challenger used to find interactions worth adding to the explainable GLM"],
    stack: ["Python", "statsmodels", "LightGBM", "GLMs", "pandas"], kw: "insurance pricing rating factors lift gini regression",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/insurance-pricing-glm"]] },
  { id: "pe", title: "Retail Price Elasticity & Optimal Pricing", cat: "Pricing", f: ["pricing"], img: "price-elasticity.png", tag: "Featured",
    short: "A year of UK retail transactions. Controlling for seasonality and product mix tripled the measured price sensitivity.",
    big: ["−0.8 → −2.4", "naive vs controlled elasticity"],
    summary: "A naive fit of price against volume said customers barely react to price, which points towards price rises. Once Christmas seasonality and product differences were controlled for, demand turned out three times as price-sensitive, which flips the decision.",
    stats: [["541k", "invoice lines"], ["3×", "more price-sensitive after controls"], ["±10%", "guard-railed price moves"]],
    bullets: ["Log-log demand models with product and week fixed effects", "Prices measured on small orders only, so bulk discounts don't fake a price–volume link", "Noisy product estimates shrunk towards the average; unreliable ones held at current price", "Live Excel scenario tool so commercial teams can test their own cost assumptions"],
    stack: ["Python", "statsmodels", "Excel", "Econometrics"], kw: "price elasticity margin modelling scenario modelling regression pandas",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/retail-price-elasticity"]] },
  { id: "res", title: "Claims Reserving Back-Test", cat: "Insurance", f: ["pricing"], img: "claims-reserving.png", tag: "New",
    short: "Chain ladder, Bornhuetter-Ferguson, Cape Cod and Mack, written from scratch and checked against what 82 insurers actually paid.",
    big: ["70%", "coverage of Mack's \"95%\" interval"],
    summary: "Reserves are the biggest number on most insurers' balance sheets. I estimated them the way an actuary would have in 1997, using public CAS Schedule P data, then compared each method with what was really paid over the next decade.",
    stats: [["82", "US motor insurers"], ["+9.7%", "paid chain ladder error"], ["−13.2%", "incurred chain ladder error"]],
    bullets: ["Implemented chain ladder, Bornhuetter-Ferguson, Cape Cod and Mack's standard error from scratch", "Back-tested every method on industry and company level against actual run-off", "Diagnosed the drivers: faster claim payments and falling loss ratios broke the 'future = past' assumption", "Showed the uncertainty model was far too confident: 70% coverage for a 95% interval"],
    stack: ["Python", "pandas", "NumPy", "Actuarial"], kw: "loss reserving insurance chain ladder",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/claims-reserving-backtest"]] },
  { id: "fuel", title: "UK Fuel Pricing in Excel & Power BI", cat: "Pricing", f: ["pricing", "analytics"], img: "uk-fuel-pricing.png", tag: "New",
    short: "24 years of UK pump prices, Brent crude and 1,100 stations, analysed only with Excel formulas and Power BI.",
    big: ["54% vs 24%", "of a crude rise vs a fall reaching petrol prices within a week (since 2020)"],
    summary: "Do pump prices go up like a rocket and come down like a feather? Built entirely in Excel (LINEST, INDEX/MATCH, array formulas) and Power BI (Power Query, DAX), this project breaks down where a litre's price goes, tests pass-through of crude cost rises and falls, and compares prices across 1,100 stations. The asymmetry only appeared after 2020; before that, rises and falls passed through at the same speed.",
    stats: [["52%", "of the petrol price is duty and VAT"], ["+2.3p", "spread after crude falls (−0.8p after rises)"], ["+12.5p", "a litre at service areas vs local sites"]],
    bullets: ["Weekly DESNZ pump prices since 2003 matched to Brent and USD/GBP with INDEX/MATCH and AVERAGEIFS", "Rockets-and-feathers regression with Excel LINEST: rises and falls at 0-4 week lags, split 2003-19 vs 2020-26", "Brands price within about 1p of each other; location matters more (13.3p across postcode areas)", "Three-page Power BI report with slicers, DAX measures and a heat-mapped postcode table"],
    stack: ["Excel", "Power BI", "DAX", "Power Query"], kw: "pricing excel power bi dax power query linest pass-through fuel prices margins dashboard",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/uk-fuel-pricing-excel-powerbi"]] },
  { id: "nyccp", title: "NYC Congestion Pricing", cat: "Pricing", f: ["pricing", "analytics"], img: "nyc-congestion.png", tag: "New",
    short: "61M taxi trips in DuckDB SQL: what a $0.75 per-trip fee did to demand, speeds, fares and tips.",
    big: ["+4.5%", "taxi trips into the zone vs uptown Manhattan"],
    summary: "New York began charging drivers to enter Manhattan in January 2025, while taxi riders paid a flat $0.75. Using 61 million yellow-taxi trips, a difference-in-differences against uptown Manhattan shows taxi demand held up, trips into the zone grew, speeds improved modestly and riders paid slightly less than the fee because faster trips ran the meter for less time.",
    stats: [["61M", "yellow-taxi trips, 2024-2025"], ["+2.4%", "weekday daytime speed inside the zone"], ["+3.0%", "rider's total cost (about 60 cents)"]],
    bullets: ["Charging-zone taxi zones identified from the data itself, using the new fee field", "Rejected a misleading comparison group (airport trips, +45-80%) for uptown Manhattan", "Log-OLS DiD with date fixed effects and group seasonality, errors clustered by week", "Tipping unchanged at 27-28%; results robust to dropping December"],
    stack: ["SQL", "DuckDB", "Python", "statsmodels"], kw: "pricing congestion pricing surcharge demand causal inference difference in differences parquet",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/nyc-congestion-pricing"]] },
  { id: "gbdemand", title: "GB Electricity Demand Forecast", cat: "Forecasting", f: ["forecasting", "ml"], img: "gb-demand.png", tag: "New",
    short: "Day-ahead half-hourly demand forecast from open data, tested on 23 unseen months against the grid operator.",
    big: ["−12%", "daily-peak error when averaged with NESO's forecast"],
    summary: "Every morning Great Britain's grid operator forecasts tomorrow's demand. I built my own from open data, using only weather forecasts known the day before, and tested both on 23 unseen months. NESO wins overall (2.9% vs 4.2% error), but on underlying demand my model matches it; the gap is rooftop solar and small wind, and averaging the two cuts daily-peak error by 12%.",
    stats: [["2.91%", "underlying-demand error (NESO 2.90%)"], ["33,532", "half-hours tested"], ["~1 GW", "extra demand per 1°C colder"]],
    bullets: ["Six years of half-hourly files with three date formats harmonised in DuckDB SQL", "Three LightGBM models: underlying demand, plus solar and wind as a share of capacity", "Strict day-ahead set-up: archived weather forecasts, no future information", "Error broken down into demand, solar/wind estimation and weather-forecast error"],
    stack: ["Python", "LightGBM", "SQL", "DuckDB"], kw: "forecasting time series energy electricity demand lightgbm weather",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/gb-electricity-demand-forecast"]] },
  { id: "wales20", title: "Wales 20mph: Did It Work?", cat: "Causal analytics", f: ["analytics"], img: "wales-20mph.png", tag: "New",
    short: "583k police collision records: a difference-in-differences on Wales' 20mph default limit, with England as the control.",
    big: ["−19%", "casualties on Welsh built-up roads vs England"],
    summary: "In September 2023 Wales made 20mph the default on most 30mph roads. Using DfT's STATS19 collision records for every council area in England and Wales, a fixed-effects Poisson difference-in-differences shows casualties on built-up roads fell about a fifth relative to England, with no gap before the change and no effect on faster roads the policy didn't touch.",
    stats: [["−15%", "killed or seriously injured"], ["−23%", "pedestrians and cyclists"], ["~410", "fewer casualties a year in Wales"]],
    bullets: ["583k collisions and 741k casualties cleaned in DuckDB SQL into a 312 council-area × 62-month panel", "Poisson DiD with area and month fixed effects, standard errors clustered by area", "Event study: flat before Sept 2023, a steady −15% to −28% gap for 11 quarters after", "Placebo on 40mph+ roads (+5%, not significant) and a pre-trend test (p = 0.50)"],
    stack: ["SQL", "DuckDB", "Python", "pyfixest"], kw: "causal inference difference in differences event study public policy road safety sql duckdb",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/wales-20mph-road-safety"]] },
  { id: "shelf", title: "How UK Shops Set Prices", cat: "Pricing", f: ["pricing", "analytics"], img: "uk-pricing-dynamics.png", tag: "New",
    short: "9.6M ONS shop-level price quotes in DuckDB SQL: price points, repricing frequency, promotions and London pricing.",
    big: ["5.9% → 11.4%", "share of prices rising each month, 2021 to 2022"],
    summary: "Every month ONS records the price of the same products in thousands of UK shops. Following each product month to month across 6,675 shops shows how retailers really price: inflation came through as more frequent rises rather than bigger ones, .99 price points force lumpy increases, and sales are more often the start of a markdown than cover for a hike.",
    stats: [["9.6M", "price quotes, 2019-2025"], ["4 vs 7", "months a price lasts: chains vs independents"], ["+10%", "London premium for the median item"]],
    bullets: ["70 monthly files with changing layouts harmonised in DuckDB SQL; each product followed month to month", "2022: rises nearly twice as frequent while the average rise shrank (14.3% to 11.5%)", "58% of rises from a .99 price land on another .99; under £5 that means a 29% jump vs 8%", "After a one-month sale prices end lower 16% of the time vs 5% with no sale; April is repricing month"],
    stack: ["SQL", "DuckDB", "Python", "pandas"], kw: "pricing price points inflation promotions regional pricing sql duckdb ons retail",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/uk-retail-pricing-dynamics"]] },
  { id: "bnb", title: "London Airbnb Pricing", cat: "Pricing", f: ["pricing", "ml"], img: "airbnb-pricing.png", tag: "New",
    short: "39,889 London listings: what each feature is worth per night, a fair-price model, and what underpricing costs.",
    big: ["−16%", "revenue for listings priced 15–30% below fair value"],
    summary: "What is a London Airbnb listing worth per night? A hedonic regression prices each feature with size, location and quality held fixed, and a LightGBM model gives every listing a fair price. Comparing asking prices with fair prices shows that underpriced listings book no more nights; they just earn less.",
    stats: [["39,889", "active listings"], ["16.9%", "median error, out-of-fold"], ["+17%", "per extra bedroom"]],
    bullets: ["Hedonic OLS on log price with borough fixed effects and robust standard errors", "Feature premiums: air con +16%, dishwasher +14%, Superhost +8%, shared bathroom −24%", "LightGBM fair price, 5-fold out-of-fold: 57% of listings within 20% vs 42% for a borough median", "Price gap vs estimated bookings and revenue, with the occupancy caveats spelled out"],
    stack: ["Python", "statsmodels", "LightGBM", "pandas"], kw: "pricing hedonic regression revenue management london airbnb",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/london-airbnb-pricing"]] },
  { id: "credit", title: "Credit Risk Scorecard", cat: "Risk analytics", f: ["pricing", "ml"], img: "credit-scorecard.png", tag: "New",
    short: "30,000 card customers: WoE binning, a points-based scorecard, a LightGBM challenger and a profit-optimised cut-off.",
    big: ["22% → 10%", "default rate at the chosen cut-off"],
    summary: "A full application-style scorecard built the way retail lenders build them: weight-of-evidence binning written from scratch, information value screening, a logistic model scaled to points, then a cut-off chosen on profit with fairness and stability checks.",
    stats: [["0.52 vs 0.56", "Gini: scorecard vs LightGBM"], ["7", "characteristics, 37 bins"], ["0.93", "approval-rate ratio by sex"]],
    bullets: ["Monotonic WoE binning and information value written from scratch", "Points scaling: 600 at 50:1 odds, 20 points to double the odds", "Wrong-signed and correlated characteristics removed; education and marital status excluded on policy grounds", "Cut-off at score 540 approves 50% and halves the default rate under 1:5 economics"],
    stack: ["Python", "scikit-learn", "LightGBM", "pandas"], kw: "credit risk scorecard logistic regression weight of evidence",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/credit-risk-scorecard"]] },
  { id: "clv", title: "Customer Lifetime Value", cat: "Customer analytics", f: ["analytics", "forecasting"], img: "clv.png", tag: "New",
    short: "BG/NBD and Gamma-Gamma written from scratch, with a hold-out test. Half of the customers who looked lost came back.",
    big: ["50%", "of one-time buyers bought again within 23 weeks"],
    summary: "Which customers will matter next year? RFM gives a quick backwards view; probabilistic models give a forward one. Fitted on six months and tested on the next 23 weeks, the model showed that silent wholesale customers mostly buy rarely rather than leave.",
    stats: [["4,334", "customers"], ["62%", "of next year's value in the top 20%"], ["1,360 vs 0", "hold-out purchases by one-time buyers: actual vs run-rate"]],
    bullets: ["BG/NBD and Gamma-Gamma likelihoods coded in SciPy, with hypergeometric conditional expectations", "Checked against Pareto/NBD: both find near-zero dropout", "Hold-out test against a run-rate baseline, honest about the Christmas under-forecast", "12-month CLV for every customer and what it means for win-back budgets"],
    stack: ["Python", "SciPy", "pandas"], kw: "customer lifetime value rfm segmentation regression",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/customer-lifetime-value"]] },
  { id: "fc", title: "UK Retail Sector Forecasting to 2027", cat: "Forecasting · BI", f: ["forecasting", "analytics"], img: "retail-forecasting.jpg", tag: "Featured",
    short: "ONS sales for 8 sectors: DuckDB star schema, ETS/SARIMA/Theta ensemble, 4-page Power BI report.",
    big: ["18%", "less error than the seasonal-naive benchmark"],
    summary: "Where is UK retail heading? An end-to-end pipeline on the official ONS Retail Sales Index: SQL modelling, a back-tested forecasting ensemble, and a Power BI report kept under version control.",
    stats: [["+1.7%", "2027 volume growth"], ["+5.2%", "2027 value growth"], ["27", "DAX measures"]],
    bullets: ["DuckDB star schema with window functions for YoY growth, implied prices and seasonal indices", "ETS, SARIMA, Theta and an ensemble; COVID months replaced by an STL counterfactual", "13-origin rolling back-test, 12 months ahead; intervals from real back-test errors", "4-page Power BI report (TMDL + PBIR) with sector selector"],
    stack: ["Python", "SQL", "DuckDB", "Power BI", "DAX"], kw: "time-series forecasting statsmodels",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/retail-sales-forecasting"]] },
  { id: "churn", title: "Customer Churn → Retention Campaign", cat: "Machine learning", f: ["ml", "analytics"], img: "churn.png", tag: "New",
    short: "Churn model on 7,043 telecom customers, turned into a profit-optimised retention offer.",
    big: ["3×", "profit vs offering the deal to everyone"],
    summary: "A churn score is not a decision. I compared logistic regression with LightGBM, then built the economics of a 20%-off retention offer to work out exactly who is worth contacting, and how that changes if the offer works less well than hoped.",
    stats: [["0.85", "AUC"], ["40%", "of customers contacted"], ["80%", "of churners reached"]],
    bullets: ["Logistic regression (for explainable odds ratios) vs LightGBM; 5-fold CV", "Calibration and gains charts to check the probabilities are usable", "Expected-value targeting with contact cost, discount cost and margin", "Save-rate sensitivity from 10% to 50%"],
    stack: ["Python", "scikit-learn", "LightGBM", "pandas"], kw: "churn customer analytics regression retention",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/customer-churn-retention"]] },
  { id: "ab", title: "A/B Test Analysis, Done Properly", cat: "Experimentation", f: ["analytics"], img: "ab-test.png", tag: "New",
    short: "90k-player experiment with SRM check, CIs, bootstrap, Bayesian probability, power and a peeking simulation.",
    big: ["−0.82 pp", "day-7 retention, p = 0.002"],
    summary: "A mobile game moved its first progress gate from level 30 to 40. Beyond the headline test, I ran the checks an experimentation team should: was traffic split fairly, was the test big enough, and what happens if you stop early?",
    stats: [["90,189", "players"], ["0.74 pp", "minimum detectable effect"], ["5% → 26%", "false positives from peeking"]],
    bullets: ["Two-proportion z-tests with confidence intervals, plus bootstrap and Bayesian checks", "Detected a sample ratio mismatch and showed the result survives the worst case", "Power and minimum-detectable-effect analysis", "A/A simulation of peeking at results"],
    stack: ["Python", "SciPy", "Statistics"], kw: "a/b testing hypothesis testing bootstrap experimentation",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/ab-test-analysis"]] },
  { id: "house", title: "UK Housing Market Analytics in SQL", cat: "SQL analytics", f: ["analytics"], img: "uk-housing.png", tag: "Dashboard",
    short: "All 2.3M England & Wales house sales for 2023–25 in DuckDB SQL, with the stamp duty rush as a natural experiment.",
    big: ["+112%", "completions in March 2025 vs a year earlier"],
    summary: "HM Land Registry publishes every house sale. I analysed three years of them in SQL to measure the April 2025 stamp duty rush, and to spot traps like a 'price crash' that was really just a change in mix.",
    stats: [["2.3M", "sales"], ["+170% vs +9%", "£425k+ vs under-£125k rush"], ["48%", "new-build flat premium"]],
    bullets: ["DuckDB SQL with CTEs and window functions over 2.3M rows", "Price bands with no tax change used as a control group", "Found two-thirds of prices are multiples of £5k; 3.4× more sales at £500k than just above", "Interactive Plotly dashboard on GitHub Pages"],
    stack: ["SQL", "DuckDB", "Python", "Plotly"], kw: "sql analytics",
    links: [["Open dashboard", "https://mitrasouvik1111-spec.github.io/uk-housing-market-sql/"], ["View code", "https://github.com/mitrasouvik1111-spec/uk-housing-market-sql"]] },
  { id: "fx", title: "FX Forecasting with Koopman Operators", cat: "MSc dissertation", f: ["forecasting", "ml"], gen: "∂x/∂t",
    short: "Graph-embedded dynamic mode decomposition on 5 major USD currency pairs, walk-forward tested.",
    big: ["86/100", "dissertation mark"],
    summary: "My MSc dissertation applied Graph-Embedded Dynamic Mode Decomposition (GEDMD), a Koopman-operator method, to forecasting EUR/USD, USD/JPY, GBP/USD, USD/CNH and USD/CAD.",
    stats: [["5", "currency pairs"], ["86/100", "mark"]],
    bullets: ["Daily OHLC data pipeline for five major pairs", "GEDMD model linking currencies through a graph structure", "Walk-forward and Monte Carlo testing out of sample"],
    stack: ["Python", "NumPy", "Time series"], kw: "time-series forecasting",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/fx-gedmd-koopman"]] },
  { id: "funnel", title: "Customer Funnel Analysis", cat: "SQL analytics", f: ["analytics"], gen: "SQL",
    short: "5,000 users through a 5-stage e-commerce funnel in BigQuery.",
    big: ["31%", "of visitors add to cart: the biggest leak"],
    summary: "Where does an online shop lose its customers? A step-by-step funnel in BigQuery SQL showed checkout works well; the problem is getting people to add anything to the cart.",
    stats: [["5,000", "users"], ["16.5%", "overall conversion"]],
    bullets: ["Funnel stages, step conversion and overall conversion in SQL", "Time-to-conversion for buyers", "Recommendation: fix product pages before checkout"],
    stack: ["SQL", "BigQuery"], kw: "sql analytics",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/customer-funnel-analysis"]] },
  { id: "epl", title: "Premier League Score Predictor", cat: "Statistics", f: ["forecasting"], gen: "⚽",
    short: "Dixon-Coles Poisson model predicting match scores from live fixture data.",
    big: ["Poisson", "the same maths as insurance claim counts"],
    summary: "Goals, like insurance claims, are rare events that a Poisson model describes well. I built a Dixon-Coles model to predict Premier League scorelines from live fixture data.",
    stats: [["Dixon-Coles", "bivariate Poisson"]],
    bullets: ["Attack and defence strengths per team", "Dixon-Coles low-score correction", "Scoreline probabilities from live fixtures"],
    stack: ["Python", "Statistics"], kw: "poisson regression",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/epl-predictor"]] },
  { id: "aig", title: "AIG Actuarial Job Simulation", cat: "Insurance", f: ["pricing"], gen: "€",
    short: "Marine liability claims analysis and pure-premium pricing for a simulated client.",
    big: ["Pure premium", "pricing for a marine client"],
    summary: "A job simulation of an actuarial pricing task: analysing a marine liability client's claims history and pricing the cover.",
    stats: [["Excel", "actuarial pricing"]],
    bullets: ["Claims frequency and severity analysis", "Pure-premium calculation", "Pricing recommendation"],
    stack: ["Excel", "Actuarial"], kw: "insurance pricing",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/aig-actuarial-job-simulation"]] },
  { id: "asy", title: "UK Asylum Statistics, 2010–2025", cat: "Data cleaning · viz", f: ["analytics"], gen: "15y",
    short: "Messy Home Office spreadsheets turned into clean data: backlog, costs and an appeals Sankey.",
    big: ["15 years", "of government data cleaned"],
    summary: "Government statistics rarely arrive analysis-ready. I turned 15 years of Home Office spreadsheets into a clean dataset and visualised the backlog, costs and appeals flow.",
    stats: [["2010–2025", "coverage"]],
    bullets: ["Cleaning inconsistent multi-sheet government spreadsheets", "Backlog and cost trends", "Appeals Sankey diagram"],
    stack: ["Python", "pandas", "Plotly"], kw: "data cleaning",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/uk_asylum_analysis_2025"]] },
  { id: "mb", title: "Retail Sales & Profit Capstone", cat: "Analytics · BI", f: ["analytics"], gen: "Σ",
    short: "6 categories, 5 countries: cleaning, EDA and regression of profit drivers.",
    big: ["Tableau", "dashboard of profit drivers"],
    summary: "Capstone project from my MetBrains data analytics role: what drives profit across product categories and countries?",
    stats: [["6", "categories"], ["5", "countries"]],
    bullets: ["Data cleaning and EDA", "Regression of profit drivers", "Tableau dashboard"],
    stack: ["Python", "Tableau"], kw: "regression pandas",
    links: [["View code", "https://github.com/mitrasouvik1111-spec/metbrains-capstone-bootcamp"]] }
];
const grid = $("#pgrid");
const text = p => (p.title + " " + p.short + " " + p.stack.join(" ") + " " + p.bullets.join(" ") + " " + p.kw + " " + p.cat).toLowerCase();
grid.innerHTML = P.map(p => `
  <button class="pcard reveal" data-id="${p.id}" data-f="${p.f.join(" ")}">
    ${p.tag ? `<span class="ptag">${p.tag}</span>` : ""}
    <div class="thumb ${p.img ? "" : "gen"}">${p.img ? `<img src="assets/img/${p.img}" alt="" loading="lazy">` : `<span>${p.gen}</span>`}</div>
    <div class="pbody"><span class="cat">${p.cat}</span><h3>${p.title}</h3><p>${p.short}</p>
      <div class="big"><b>${p.big[0]}</b><span>${p.big[1]}</span></div></div>
  </button>`).join("");
let filt = "all", q = "";
const applyFilter = () => {
  let shown = 0;
  $$(".pcard", grid).forEach(c => {
    const p = P.find(x => x.id === c.dataset.id);
    const ok = (filt === "all" || p.f.includes(filt)) && (!q || text(p).includes(q));
    c.classList.toggle("hide", !ok); if (ok) { shown++; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop", "in"); }
  });
  $("#pEmpty").hidden = shown > 0;
};
$$("#pFilters .chip").forEach(b => b.addEventListener("click", () => {
  $$("#pFilters .chip").forEach(x => x.classList.toggle("on", x === b)); filt = b.dataset.f; applyFilter();
}));
$("#pSearch").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); applyFilter(); });
// spotlight + tilt
$$(".pcard", grid).forEach(c => {
  c.addEventListener("mousemove", e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
    if (!reduced) c.style.transform = `perspective(900px) rotateX(${(.5 - y / r.height) * 5}deg) rotateY(${(x / r.width - .5) * 6}deg) translateY(-4px)`;
  });
  c.addEventListener("mouseleave", () => { c.style.transform = ""; });
  c.addEventListener("click", () => openModal(c.dataset.id));
});
// modal
const modal = $("#modal");
const openModal = id => {
  const p = P.find(x => x.id === id);
  $("#mImg").innerHTML = p.img ? `<img src="assets/img/${p.img}" alt="${p.title} chart">` : "";
  $("#mTag").textContent = p.cat; $("#mTitle").textContent = p.title; $("#mSummary").textContent = p.summary;
  $("#mStats").innerHTML = p.stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");
  $("#mBullets").innerHTML = p.bullets.map(b => `<li>${b}</li>`).join("");
  $("#mStack").innerHTML = p.stack.map(s => `<span>${s}</span>`).join("");
  $("#mLinks").innerHTML = p.links.map((l, i) => `<a class="btn ${i === 0 ? "btn-primary" : "btn-ghost"}" href="${l[1]}" target="_blank" rel="noopener">${l[0]} →</a>`).join("");
  modal.hidden = false; document.body.style.overflow = "hidden"; $(".modal-x").focus();
};
const closeModal = () => { modal.hidden = true; document.body.style.overflow = ""; };
$$("[data-close]", modal).forEach(el => el.addEventListener("click", closeModal));
addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

/* ---------- experience timeline ---------- */
const jobs = [
  ["Imaging Administrator", "Nuffield Health", "2026 – present", ["Billing analytics across private medical insurance, self-pay and NHS patients", "Automated recurring reporting with <b>Power Query</b>"]],
  ["Data Analyst (remote)", "MetBrains", "2026", ["Capstone analytics project on retail sales and profit drivers", "Cleaning, EDA and regression in Python; dashboard in <b>Tableau</b>"]],
  ["Data / Performance Analyst", "Ashoke Ghosh & Associates", "2023 – 2025", ["Apartment pricing and brokerage-charge analysis", "Python pipelines cut incomplete records from about <b>1 in 5 to under 1 in 20</b> across 1.8M+ time-series records", "Built <b>9 Power BI dashboards</b> giving live visibility across 18 projects"]],
  ["MIS / Technical Analyst", "Kotak Securities", "2022 – 2023", ["Analysed how <b>5,000+ trading clients</b> responded to volume-based commission rates", "Presented pricing recommendations to Finance and Trading", "Automated MI reporting for national leadership"]],
  ["Analyst (client: PitchBook)", "Netscribes", "2021 – 2022", ["M&amp;A, venture capital and private equity data research", "Over <b>99.5% accuracy</b> on 10,000+ records"]]
];
$("#timeline").innerHTML = jobs.map((j, i) => `
  <div class="job reveal ${i === 2 ? "open" : ""}"><div class="job-head"><div><h3>${j[0]}</h3><p>${j[1]}</p></div><div class="when">${j[2]}<i>+</i></div></div>
  <div class="job-body"><ul>${j[3].map(b => `<li>${b}</li>`).join("")}</ul></div></div>`).join("");
const setH = job => { const b = $(".job-body", job); b.style.maxHeight = job.classList.contains("open") ? b.scrollHeight + "px" : "0"; };
$$(".job").forEach(job => { setH(job); job.addEventListener("click", () => { job.classList.toggle("open"); setH(job); }); });

/* ---------- skills ---------- */
const skills = {
  "Analysis & modelling": ["SQL", "Python", "pandas", "scikit-learn", "statsmodels", "LightGBM", "GLMs", "Regression", "Time-series forecasting", "A/B testing", "Hypothesis testing", "Bootstrap"],
  "Pricing & insurance": ["Price elasticity", "Rating factors", "Margin modelling", "Scenario modelling", "Loss reserving", "Lift / Gini", "Poisson", "Actuarial"],
  "BI & tools": ["Power BI", "DAX", "Tableau", "Excel", "Power Query", "BigQuery", "DuckDB", "Plotly"]
};
$("#skillsBox").innerHTML = Object.entries(skills).map(([g, list]) => `<div class="skill-group reveal"><h3>${g}</h3>${list.map(s => {
  const key = s.toLowerCase().replace(" / ", " "); const n = P.filter(p => text(p).includes(key)).length;
  return `<button class="skill" data-s="${s}" ${n ? "" : 'data-none="1"'}>${s}${n ? `<sup>${n}</sup>` : ""}</button>`; }).join("")}</div>`).join("");
$$(".skill").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.none) { b.animate([{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }], 250); return; }
  const s = b.dataset.s.toLowerCase().replace(" / ", " ");
  $$("#pFilters .chip").forEach(x => x.classList.toggle("on", x.dataset.f === "all")); filt = "all";
  $("#pSearch").value = b.dataset.s; q = "";
  let shown = 0;
  $$(".pcard", grid).forEach(c => { const ok = text(P.find(x => x.id === c.dataset.id)).includes(s);
    c.classList.toggle("hide", !ok); if (ok) { shown++; c.classList.add("in", "flash"); setTimeout(() => c.classList.remove("flash"), 1600); } });
  $("#pEmpty").hidden = shown > 0;
  document.getElementById("projects").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}));

/* ---------- go ---------- */
watchReveal();
// init the first demo when the playground first comes into view (Chart.js needs a laid-out canvas)
const pgObs = new IntersectionObserver(es => { if (es[0].isIntersecting) { showTab("price"); pgObs.disconnect(); } }, { rootMargin: "200px" });
pgObs.observe($("#playground"));
})();
