"use strict";
{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const C = { marine: "#1d2a5c", rot: "#e8453c", gelb: "#ffc933", petrol: "#19a39a", pflaume: "#7b4fd1", blau: "#2b6cde", leise: "#566083", rand: "#e0c99d" };
const fmt = (n, d = 2) => { if (!isFinite(n)) return "–"; const v = +n.toFixed(d); return (Object.is(v, -0) ? 0 : v).toLocaleString("de-DE", { maximumFractionDigits: d }).replace(/-/g, "−"); };
const pct = (x, d = 1) => fmt(x * 100, d) + " %";
const sv = i => `<svg viewBox="0 10 320 100" preserveAspectRatio="xMidYMid slice" role="img">${i}</svg>`;
const schild = (x, y, w, t) => `<g><rect x="${x}" y="${y}" width="${w}" height="24" rx="6" fill="#fff3c4" stroke="#1d2a5c" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-family="Karla,sans-serif" font-weight="800" font-size="12" fill="#1d2a5c">${t}</text></g>`;

/* ---------- Zeichenfläche ---------- */
function prep(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.max(100, Math.floor(r.width)), h = Math.max(60, Math.floor(r.height));
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = "#fffefb"; c.fillRect(0, 0, w, h);
  return { c, w, h, s: w < 380 };
}
const font = (c, px, w = 600, mono) => { c.font = `${w} ${px}px ${mono ? '"Space Mono", monospace' : '"Karla", sans-serif'}`; };
function txt(c, t, x, y, farbe, ausr = "left", px = 13, mono, w = 700) { c.save(); font(c, px, w, mono); c.textAlign = ausr; c.textBaseline = "alphabetic"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "#fffefb"; c.strokeText(t, x, y); c.fillStyle = farbe; c.fillText(t, x, y); c.restore(); }
const nice = m => { const mag = 10 ** Math.floor(Math.log10(m / 5)); return [1, 2, 2.5, 5, 10].map(v => v * mag).find(v => v >= m / 5) || mag * 10; };

/* ---------- Zustand ---------- */
const TABS = [["zufall", "Zufall", "Kl. 5–7"], ["baum", "Baum", "Kl. 7–10"], ["tafel", "Tafel", "Kl. 10–13"], ["bino", "Binomial", "Kl. 11–13"]];
const z = { tab: "zufall" };
// Zufall
const GER = {
  muenze: { name: "Münze", lab: ["Kopf", "Zahl"], p: () => [.5, .5], col: [C.gelb, C.petrol], ziel: 0, kurz: "Kopf" },
  wuerfel: { name: "Würfel", lab: ["1", "2", "3", "4", "5", "6"], p: () => Array(6).fill(1 / 6), col: [C.rot, C.gelb, C.petrol, C.blau, C.pflaume, C.marine], ziel: 5, kurz: "6" },
  urne: { name: "Urne", lab: ["Rot", "Blau"], p: () => [z1.pu, 1 - z1.pu], col: [C.rot, C.blau], ziel: 0, kurz: "Rot" }
};
const z1 = { ger: "muenze", pu: 0.3, res: [], cnt: [0, 0], h: [], sN: 0, sH: 0 };
function neuZufall(ger = z1.ger) { z1.ger = ger; z1.res = []; z1.cnt = Array(GER[ger].lab.length).fill(0); z1.h = []; z1.sN = 0; z1.sH = 0; }
function wuerfeln(k) {
  const G = GER[z1.ger], p = G.p(); let hits = z1.cnt[G.ziel];
  for (let i = 0; i < k; i++) {
    let u = Math.random(), j = 0; while (j < p.length - 1 && u >= p[j]) { u -= p[j]; j++; }
    const L = z1.res.length; if (L >= 3 && z1.res[L - 1] === G.ziel && z1.res[L - 2] === G.ziel && z1.res[L - 3] === G.ziel) { z1.sN++; if (j === G.ziel) z1.sH++; }
    z1.res.push(j); z1.cnt[j]++; if (j === G.ziel) hits++; z1.h.push(hits / z1.res.length);
  }
}
// Baum
const z2 = { r: 3, b: 5, mit: false, sel: null };
// Tafel
const z3 = { prev: 1, sens: 99, spez: 95 };
// Binomial
const z4 = { n: 20, p: .5, k: 10, modus: "genau" };

/* ---------- Mathematik ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const bruch = (a, b) => `${a}/${b}`;
function baumDaten() {
  const t = z2.r + z2.b, L = [];
  for (const e of ["R", "B"]) for (const s of ["R", "B"]) {
    const n1 = e === "R" ? z2.r : z2.b, rr = z2.r - (z2.mit ? 0 : e === "R" ? 1 : 0), bb = z2.b - (z2.mit ? 0 : e === "B" ? 1 : 0), t2 = rr + bb, n2 = s === "R" ? rr : bb;
    L.push({ k: e + s, n1, t1: t, n2, t2, p: n1 / t * n2 / t2 });
  }
  return L;
}
function tafelDaten() {
  const N = 1000, k = Math.round(N * z3.prev / 100), TP = Math.round(k * z3.sens / 100), FN = k - TP, g = N - k, TN = Math.round(g * z3.spez / 100), FP = g - TN, pos = TP + FP;
  return { N, k, TP, FN, g, TN, FP, pos, neg: FN + TN, ppv: pos ? TP / pos : NaN };
}
function binom(n, p) { const a = Array(n + 1).fill(0); a[0] = (1 - p) ** n; for (let k = 1; k <= n; k++) a[k] = a[k - 1] * (n - k + 1) / k * p / (1 - p); return a; }

/* ---------- Szenen ---------- */
const SZ = {
  zufall: () => sv(`<rect width="320" height="124" fill="#e6f4f1"/><rect y="94" width="320" height="30" fill="#c99c63"/>${schild(14, 16, 122, "Zufallsgerät")}
    <g transform="translate(176 54) rotate(-12)"><rect width="44" height="44" rx="8" fill="#fff" stroke="#1d2a5c" stroke-width="3"/><circle cx="12" cy="12" r="4" fill="#e8453c"/><circle cx="32" cy="12" r="4" fill="#e8453c"/><circle cx="22" cy="22" r="4" fill="#e8453c"/><circle cx="12" cy="32" r="4" fill="#e8453c"/><circle cx="32" cy="32" r="4" fill="#e8453c"/></g>
    <circle cx="262" cy="80" r="24" fill="#ffc933" stroke="#1d2a5c" stroke-width="3"/><text x="262" y="87" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="20" fill="#1d2a5c">K</text>`),
  baum: () => { const t = z2.r + z2.b, ball = (i, f) => { const col = i % 4, row = Math.floor(i / 4); return `<circle cx="${112 + col * 18 + (row % 2) * 6}" cy="${96 - row * 16}" r="8" fill="${f}" stroke="#1d2a5c" stroke-width="1.5"/>`; };
    return sv(`<rect width="320" height="124" fill="#e6f4f1"/><path d="M96 40 h96 v8 h-8 v52 a12 12 0 0 1 -12 12 h-56 a12 12 0 0 1 -12 -12 v-52 h-8z" fill="#f5fbff" stroke="#1d2a5c" stroke-width="3"/>
    ${Array.from({ length: t }, (_, i) => ball(i, i < z2.r ? "#e8453c" : "#2b6cde")).join("")}${schild(204, 20, 104, "Urne")}<path d="M214 70 q30 -24 60 0" fill="none" stroke="#1d2a5c" stroke-width="3" stroke-dasharray="4 5"/><text x="244" y="92" text-anchor="middle" font-family="Karla,sans-serif" font-size="12" fill="#1d2a5c">ziehen</text>`); },
  tafel: () => sv(`<rect width="320" height="124" fill="#e6f4f1"/>${schild(14, 16, 120, "Schnelltest")}
    <rect x="30" y="54" width="120" height="30" rx="10" fill="#fff" stroke="#1d2a5c" stroke-width="3"/><rect x="44" y="62" width="28" height="14" rx="3" fill="#f3e9d6" stroke="#1d2a5c" stroke-width="1.5"/><line x1="52" y1="62" x2="52" y2="76" stroke="#e8453c" stroke-width="3"/><line x1="62" y1="62" x2="62" y2="76" stroke="#e8453c" stroke-width="3"/><text x="110" y="73" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" fill="#1d2a5c">positiv?</text>
    <circle cx="214" cy="62" r="16" fill="#f4c9a6" stroke="#1d2a5c" stroke-width="3"/><path d="M190 108 q24 -34 48 0z" fill="#19a39a" stroke="#1d2a5c" stroke-width="3"/><rect x="250" y="40" width="50" height="62" rx="6" fill="#fff" stroke="#1d2a5c" stroke-width="3"/><path d="M260 56 h30 M260 68 h30 M260 80 h20" stroke="#8d96b5" stroke-width="3"/>`),
  bino: () => { const bad = Math.round(z4.p * 10); return sv(`<rect width="320" height="124" fill="#e6f4f1"/><rect x="10" y="84" width="300" height="12" rx="6" fill="#5a647f"/>${schild(14, 14, 148, "Qualitätskontrolle")}
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${22 + i * 29}" y="${62}" width="22" height="22" rx="4" fill="${i < bad ? "#e8453c" : "#19a39a"}" stroke="#1d2a5c" stroke-width="2"/>${i < bad ? `<path d="M${28 + i * 29} 68 l10 10 m0 -10 l-10 10" stroke="#fff" stroke-width="2.5"/>` : ""}`).join("")}
    <text x="160" y="110" text-anchor="middle" font-family="Karla,sans-serif" font-size="11" fill="#1d2a5c">rot = fehlerhaft (Wahrscheinlichkeit p)</text>`); }
};

/* ---------- Zeichnen ---------- */
function zeichneZufall() {
  const G = GER[z1.ger], p = G.p(), n = z1.res.length, h = z1.cnt.map(c => n ? c / n : 0);
  { const { c, w, h: H, s } = prep($("c1")), m = { l: 40, r: 12, t: 28, b: 28 }, ymax = Math.max(.25, 1.3 * Math.max(...p, ...h)), k = G.lab.length, bw = (w - m.l - m.r) / k;
    const Y = v => H - m.b - v / ymax * (H - m.t - m.b);
    c.strokeStyle = "#ecd9b8"; c.lineWidth = 1; const st = nice(ymax); font(c, s ? 10 : 11, 400, true); c.fillStyle = C.leise; c.textAlign = "right";
    for (let v = 0; v <= ymax + 1e-9; v += st) { c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke(); c.fillText(fmt(v * 100, 0) + " %", m.l - 5, Y(v) + 4); }
    for (let i = 0; i < k; i++) {
      const x = m.l + i * bw + bw * .15, ww = bw * .7;
      c.fillStyle = G.col[i]; c.strokeStyle = C.marine; c.lineWidth = 2; c.beginPath(); c.roundRect(x, Y(h[i]), ww, Math.max(0, Y(0) - Y(h[i])), 5); c.fill(); if (h[i] > 0) c.stroke();
      c.strokeStyle = C.marine; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, Y(p[i])); c.lineTo(x + ww + 4, Y(p[i])); c.stroke(); c.setLineDash([]);
      txt(c, n ? pct(h[i], 1) : "", x + ww / 2, Y(h[i]) - 6, C.marine, "center", s ? 10 : 12, true);
      txt(c, G.lab[i], x + ww / 2, H - 8, C.marine, "center", s ? 12 : 14);
    }
    txt(c, "Balken: gezählt · gestrichelt: Wahrscheinlichkeit", m.l, 16, C.leise, "left", s ? 10 : 12, false, 600);
    txt(c, `n = ${n}`, w - m.r, 16, C.marine, "right", s ? 11 : 13, true);
  }
  { const { c, w, h: H, s } = prep($("c2")), m = { l: 40, r: 12, t: 24, b: 26 }, pt = p[G.ziel], lo = Math.max(0, pt - .3), hi = Math.min(1, pt + .3), mx = Math.max(1, Math.log10(Math.max(n, 10)));
    const X = i => m.l + Math.log10(i) / mx * (w - m.l - m.r), Y = v => H - m.b - (v - lo) / (hi - lo) * (H - m.t - m.b);
    c.strokeStyle = "#ecd9b8"; c.lineWidth = 1; font(c, s ? 10 : 11, 400, true); c.fillStyle = C.leise; c.textAlign = "right";
    const st = nice((hi - lo) * 1.2); for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) { c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke(); c.fillText(fmt(v * 100, 0) + " %", m.l - 5, Y(v) + 4); }
    c.textAlign = "center"; for (let e = 0; e <= mx + 1e-9; e++) { c.fillText(fmt(10 ** e, 0), X(10 ** e), H - 8); }
    c.save(); c.beginPath(); c.rect(m.l, m.t, w - m.l - m.r, H - m.t - m.b); c.clip();
    if (n) { c.fillStyle = "rgba(25,163,154,.2)"; c.beginPath(); for (let i = 1; i <= n; i += Math.max(1, Math.floor(n / 300))) { c.lineTo(X(i), Y(pt + 2 * Math.sqrt(pt * (1 - pt) / i))); } for (let i = n; i >= 1; i -= Math.max(1, Math.floor(n / 300))) { c.lineTo(X(i), Y(pt - 2 * Math.sqrt(pt * (1 - pt) / i))); } c.closePath(); c.fill(); }
    c.strokeStyle = C.marine; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(m.l, Y(pt)); c.lineTo(w - m.r, Y(pt)); c.stroke(); c.setLineDash([]);
    if (n) { c.strokeStyle = C.rot; c.lineWidth = 2.5; c.lineJoin = "round"; c.beginPath(); for (let i = 1; i <= n; i += Math.max(1, Math.floor(n / 600))) { const x = X(i), y = Y(z1.h[i - 1]); i === 1 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineTo(X(n), Y(z1.h[n - 1])); c.stroke(); }
    c.restore();
    txt(c, `relative Häufigkeit „${G.kurz}“ nach n Versuchen (n logarithmisch)`, m.l, 14, C.leise, "left", s ? 10 : 12, false, 600);
  }
}
function zeichneBaum() {
  const { c, w, h, s } = prep($("c1")), L = baumDaten(), t = z2.r + z2.b, sel = auswahlSet(), mx = 26, x1 = w * .30, x2 = w * (s ? .56 : .62), rootY = h / 2, yR = h * .27, yB = h * .73, ys = [h * .13, h * .38, h * .62, h * .87];
  const kante = (xa, ya, xb, yb, an, farbe, label, off) => {
    c.save(); c.strokeStyle = an ? C.marine : "#b9a67f"; c.lineWidth = an ? 4 : 2; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke(); c.restore();
    txt(c, label, (xa + xb) / 2 + (off > 0 ? 4 : -4), (ya + yb) / 2 + (off > 0 ? 14 : -6), an ? C.marine : C.leise, off > 0 ? "left" : "right", s ? 11 : 13, true);
  };
  const ball = (x, y, f, r = 11) => { c.fillStyle = f; c.strokeStyle = C.marine; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
  const pfade = { R: [x1, yR], B: [x1, yB] };
  for (const e of ["R", "B"]) { const an = L.some(l => l.k[0] === e && sel.has(l.k)); const n1 = e === "R" ? z2.r : z2.b; kante(mx + 10, rootY, x1, pfade[e][1], an, null, bruch(n1, t), e === "R" ? -1 : 1); }
  L.forEach((l, i) => { const an = sel.has(l.k), [xa, ya] = pfade[l.k[0]]; kante(xa, ya, x2, ys[i], an, null, bruch(l.n2, l.t2), i % 2 === 0 ? -1 : 1); });
  ball(mx, rootY, "#fff3c4", 14); txt(c, "Start", mx, rootY + 30, C.leise, "center", s ? 10 : 12);
  ball(x1, yR, C.rot, 12); ball(x1, yB, C.blau, 12);
  L.forEach((l, i) => {
    const an = sel.has(l.k); ball(x2, ys[i], l.k[1] === "R" ? C.rot : C.blau, 11);
    const t1 = `${l.k[0]}${l.k[1]}`.replace(/R/g, "R").replace(/B/g, "B");
    if (an) { c.fillStyle = "#fff3c4"; c.beginPath(); c.roundRect(x2 + 18, ys[i] - 15, w - x2 - 24, 30, 6); c.fill(); }
    txt(c, `${t1}: ${bruch(l.n1, l.t1)}·${bruch(l.n2, l.t2)}`, x2 + 24, ys[i] - 2, C.marine, "left", s ? 10 : 12, true);
    txt(c, `= ${pct(l.p, 1)}`, x2 + 24, ys[i] + 12, an ? C.rot : C.leise, "left", s ? 10 : 12, true);
  });
  txt(c, z2.mit ? "mit Zurücklegen" : "ohne Zurücklegen", w - 10, 16, C.marine, "right", s ? 11 : 13);
}
function zeichneTafel() {
  const D = tafelDaten(), { c, w, h, s } = prep($("c1")), cols = 40, rows = 25, top = s ? 46 : 30, cell = Math.min((w - 16) / cols, (h - top - 8) / rows), r = cell * .38;
  const ox = (w - cell * cols) / 2, oy = top;
  const typ = []; for (let i = 0; i < D.TP; i++) typ.push("tp"); for (let i = 0; i < D.FN; i++) typ.push("fn"); for (let i = 0; i < D.FP; i++) typ.push("fp"); for (let i = 0; i < D.TN; i++) typ.push("tn");
  typ.forEach((t, i) => { const x = ox + (i % cols + .5) * cell, y = oy + (Math.floor(i / cols) + .5) * cell, rot = t[0] === "t" ? t === "tp" : t === "fn"; const farbe = (t === "tp" || t === "fn") ? C.rot : C.blau, voll = t === "tp" || t === "fp";
    c.beginPath(); c.arc(x, y, r, 0, 7); if (voll) { c.fillStyle = farbe; c.fill(); } else { c.lineWidth = Math.max(1, cell * .12); c.strokeStyle = farbe; c.stroke(); } });
  const legende = [["●", C.rot, "krank, Test positiv"], ["○", C.rot, "krank, negativ"], ["●", C.blau, "gesund, positiv"], ["○", C.blau, "gesund, negativ"]];
  font(c, s ? 10 : 12, 600); legende.forEach(([sym, f, t], i) => { const x = s ? 8 + (i % 2) * (w / 2) : 8 + i * 140, y = s ? 16 + Math.floor(i / 2) * 15 : 18; c.fillStyle = f; c.textAlign = "left"; c.fillText(sym, x, y); c.fillStyle = C.marine; c.fillText(" " + t, x + 10, y); });
  $("tafel").innerHTML = `<table class="tf"><caption>1000 Personen. Rot: wirklich krank. Gefüllt: Test positiv.</caption><thead><tr><th></th><th>Test positiv</th><th>Test negativ</th><th>Summe</th></tr></thead><tbody>
   <tr><th>krank</th><td class="tp">${D.TP}</td><td class="fn">${D.FN}</td><td class="su">${D.k}</td></tr>
   <tr><th>gesund</th><td class="fp">${D.FP}</td><td class="tn">${D.TN}</td><td class="su">${D.g}</td></tr>
   <tr><th>Summe</th><td class="su">${D.pos}</td><td class="su">${D.neg}</td><td class="su">${D.N}</td></tr></tbody></table>`;
}
function zeichneBino() {
  const { n, p, k } = z4, a = binom(n, p), { c, w, h, s } = prep($("c1")), m = { l: 42, r: 12, t: 28, b: 30 }, ymax = Math.max(...a) * 1.18, bw = (w - m.l - m.r) / (n + 1);
  const Y = v => h - m.b - v / ymax * (h - m.t - m.b), wahl = i => z4.modus === "genau" ? i === k : z4.modus === "hoechstens" ? i <= k : i >= k;
  const st = nice(ymax); c.strokeStyle = "#ecd9b8"; c.lineWidth = 1; font(c, s ? 10 : 11, 400, true); c.fillStyle = C.leise; c.textAlign = "right";
  for (let v = 0; v <= ymax + 1e-9; v += st) { c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke(); c.fillText(fmt(v * 100, st < .01 ? 1 : 0) + " %", m.l - 5, Y(v) + 4); }
  for (let i = 0; i <= n; i++) { const x = m.l + i * bw; c.fillStyle = wahl(i) ? C.rot : C.petrol; c.fillRect(x + bw * .08, Y(a[i]), Math.max(1, bw * .84), Y(0) - Y(a[i])); if (bw > 7) { c.strokeStyle = C.marine; c.lineWidth = 1; c.strokeRect(x + bw * .08, Y(a[i]), bw * .84, Y(0) - Y(a[i])); } }
  const step = Math.max(1, Math.ceil((n + 1) / (s ? 8 : 14))); c.fillStyle = C.marine; c.textAlign = "center"; for (let i = 0; i <= n; i += step) c.fillText(String(i), m.l + (i + .5) * bw, h - 10);
  const E = n * p, sd = Math.sqrt(n * p * (1 - p)); c.save(); c.strokeStyle = C.marine; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(m.l + (E + .5) * bw, m.t); c.lineTo(m.l + (E + .5) * bw, h - m.b); c.stroke(); c.restore();
  txt(c, `Erwartungswert ${fmt(E, 1)}`, Math.min(w - m.r, m.l + (E + .5) * bw + 6), m.t - 8, C.marine, "left", s ? 10 : 12);
  txt(c, `rot: ${z4.modus === "genau" ? "X = " + k : z4.modus === "hoechstens" ? "X ≤ " + k : "X ≥ " + k}`, w - m.r, m.t - 8, C.rot, "right", s ? 10 : 12);
}

/* ---------- Anzeige je Ansicht ---------- */
const wertZelle = (k, t, v) => `<div class="${k}"><dt>${t}</dt><dd>${v}</dd></div>`;
const auswahlSet = () => { const s = z2.sel; if (!s) return new Set(); if (s === "ver") return new Set(["RB", "BR"]); if (s === "gl") return new Set(["RR", "BB"]); return new Set([s]); };
function anzeigen() {
  const t = z.tab;
  $("box2").hidden = t !== "zufall"; $("tafel").hidden = t !== "tafel";
  if (t === "zufall") {
    const G = GER[z1.ger], p = G.p(), n = z1.res.length, k = z1.cnt[G.ziel], pt = p[G.ziel], h = n ? k / n : NaN;
    zeichneZufall();
    $("werte").innerHTML = wertZelle("", "Versuche n", n) + wertZelle("r", `Treffer „${G.kurz}“`, k) + wertZelle("p", "relative Häufigkeit", n ? pct(h) : "–") + wertZelle("b", "Wahrscheinlichkeit", pct(pt)) + wertZelle("", "Treffer − n·p (absolut)", n ? fmt(k - n * pt, 1) : "–") + wertZelle("", `Nach 3× „${G.kurz}“ folgt „${G.kurz}“`, z1.sN ? `${pct(z1.sH / z1.sN, 0)} (${z1.sH}/${z1.sN})` : "–");
    $("hinweis").innerHTML = n ? `<b>Nach ${n} Versuchen:</b> relative Häufigkeit ${pct(h)}, Wahrscheinlichkeit ${pct(pt)}. Der Abstand der Anteile (${fmt((h - pt) * 100, 1)} Prozentpunkte) wird mit mehr Versuchen kleiner, der Abstand der Anzahlen (${fmt(k - n * pt, 1)}) kann dagegen wachsen.${z1.sN ? ` Nach drei „${G.kurz}“ in Folge war der nächste Versuch in ${pct(z1.sH / z1.sN, 0)} der Fälle wieder „${G.kurz}“: Der Zufall gleicht nichts aus.` : ""}` : `<b>Würfle, ziehe und zähle:</b> Jeder Knopf wiederholt den Versuch. Gestrichelt siehst du, was nach der Rechnung zu erwarten ist.`;
    $("szene-satz").textContent = z1.ger === "urne" ? `Urne mit ${pct(z1.pu, 0)} roten Kugeln: Jede Ziehung ist unabhängig von den früheren.` : z1.ger === "muenze" ? "Eine faire Münze: Kopf und Zahl sind gleich wahrscheinlich, auch nach einer Serie." : "Ein fairer Würfel: Jede Zahl hat die Wahrscheinlichkeit 1/6, egal was vorher fiel.";
    $("szene").innerHTML = SZ.zufall(); $("grenze").textContent = "Echte Münzen und Würfel sind nie perfekt. Das Modell nimmt gleich wahrscheinliche Ausgänge an.";
  } else if (t === "baum") {
    const L = baumDaten(), sel = auswahlSet(), P = k => L.find(l => l.k === k).p; zeichneBaum();
    const summe = L.reduce((x, l) => x + l.p, 0), selP = L.filter(l => sel.has(l.k)).reduce((x, l) => x + l.p, 0);
    $("werte").innerHTML = wertZelle("r", "P(RR)", pct(P("RR"))) + wertZelle("p", "P(RB)", pct(P("RB"))) + wertZelle("p", "P(BR)", pct(P("BR"))) + wertZelle("b", "P(BB)", pct(P("BB"))) + wertZelle("", "Summe aller Pfade", pct(summe)) + wertZelle("r", "Auswahl", sel.size ? pct(selP) : "–");
    const t1 = z2.r + z2.b; let txtH;
    if (!sel.size) txtH = z2.mit ? `<b>Mit Zurücklegen</b> bleibt die zweite Stufe gleich: ${bruch(z2.r, t1)} rot, ${bruch(z2.b, t1)} blau.` : `<b>Ohne Zurücklegen</b> ändert sich die zweite Stufe: Nach Rot sind noch ${z2.r - 1} rote und ${z2.b} blaue Kugeln in der Urne, nach Blau ${z2.r} rote und ${z2.b - 1} blaue.`;
    else if (sel.size === 1) { const l = L.find(x => sel.has(x.k)); txtH = `<b>Pfadregel:</b> Entlang eines Pfads wird multipliziert: ${bruch(l.n1, l.t1)} · ${bruch(l.n2, l.t2)} = ${pct(l.p)}.`; }
    else txtH = `<b>Verschiedene Pfade werden addiert:</b> ${L.filter(l => sel.has(l.k)).map(l => `P(${l.k}) = ${pct(l.p)}`).join(" + ")} = ${pct(selP)}.`;
    $("hinweis").innerHTML = txtH;
    $("szene-satz").textContent = `Eine Urne mit ${z2.r} roten und ${z2.b} blauen Kugeln. Es werden zwei Kugeln nacheinander gezogen, ${z2.mit ? "die erste kommt zurück" : "die erste bleibt draußen"}.`;
    $("szene").innerHTML = SZ.baum(); $("grenze").textContent = "Das Baumdiagramm zählt die Reihenfolge der Züge mit.";
  } else if (t === "tafel") {
    const D = tafelDaten(); zeichneTafel();
    $("werte").innerHTML = wertZelle("b", "P(positiv | krank)", pct(z3.sens / 100, 0)) + wertZelle("r", "P(krank | positiv)", pct(D.ppv)) + wertZelle("", "Positive gesamt", D.pos) + wertZelle("", "davon wirklich krank", `${D.TP} von ${D.pos}`) + wertZelle("p", "P(negativ | gesund)", pct(z3.spez / 100, 0)) + wertZelle("", "Fehlalarme", D.FP);
    $("hinweis").innerHTML = `<b>Von ${D.pos} positiven Tests</b> betreffen nur ${D.TP} wirklich Kranke: P(krank | positiv) = ${pct(D.ppv)}. Der Test erkennt ${z3.sens} % der Kranken, doch „positiv, wenn krank“ und „krank, wenn positiv“ sind verschiedene Wahrscheinlichkeiten.`;
    $("szene-satz").textContent = `Von 1000 getesteten Personen sind ${D.k} krank. Der Test schlägt bei ${D.pos} Personen an.`;
    $("szene").innerHTML = SZ.tafel(); $("grenze").textContent = "Die Werte hängen davon ab, wer getestet wird. In echten Gruppen ist krank oder gesund nicht immer so klar getrennt.";
  } else {
    const { n, p, k } = z4, a = binom(n, p), E = n * p, sd = Math.sqrt(n * p * (1 - p)), mod = Math.floor((n + 1) * p), pk = a[k], pbis = a.slice(0, k + 1).reduce((x, y) => x + y, 0), pab = a.slice(k).reduce((x, y) => x + y, 0);
    zeichneBino();
    const sel = z4.modus === "genau" ? pk : z4.modus === "hoechstens" ? pbis : pab, lab = z4.modus === "genau" ? `P(X = ${k})` : z4.modus === "hoechstens" ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;
    $("werte").innerHTML = wertZelle("b", "Erwartungswert n·p", fmt(E, 2)) + wertZelle("", "Standardabweichung σ", fmt(sd, 2)) + wertZelle("r", lab, pct(sel, 2)) + wertZelle("p", `P(X = ${mod}) (häufigster Wert)`, pct(a[mod], 2)) + wertZelle("", "P(X ≥ 1)", pct(1 - a[0], 2)) + wertZelle("", "Versuche n", n);
    $("hinweis").innerHTML = `<b>Erwartungswert ${fmt(E, 1)}:</b> Der häufigste Wert ${mod} tritt trotzdem nur mit ${pct(a[mod], 1)} ein. Die Ergebnisse streuen um den Erwartungswert, etwa ${fmt(sd, 1)} im Typischen.`;
    $("szene-satz").textContent = `Von ${n} geprüften Teilen sind im Mittel ${fmt(E, 1)} fehlerhaft (p = ${pct(p, 0)}). Wie viele es wirklich sind, schwankt von Prüfung zu Prüfung.`;
    $("szene").innerHTML = SZ.bino(); $("grenze").textContent = "Die Binomialverteilung gilt nur, wenn die Versuche unabhängig sind und p immer gleich bleibt.";
  }
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tab === t)));
  const ausg = { pu: pct(z1.pu, 0), r: String(z2.r), b: String(z2.b), prev: fmt(z3.prev, 1) + " %", sens: z3.sens + " %", spez: z3.spez + " %", n: String(z4.n), p: fmt(z4.p, 2), k: String(z4.k) };
  for (const key in ausg) { const o = $("o-" + key); if (o) o.textContent = ausg[key]; }
}

/* ---------- Bedienung ---------- */
function baue() {
  const t = z.tab, R = [], O = [], A = [];
  if (t === "zufall") {
    ["muenze", "wuerfel", "urne"].forEach(k => A.push([k, GER[k].name, z1.ger === k]));
    if (z1.ger === "urne") R.push(["pu", "Anteil Rot", .1, .9, .1, z1.pu, C.rot]);
    O.push(["w1", "1×"], ["w10", "10×"], ["w100", "100×"], ["w1000", "1000×"], ["neu", "Neu"]);
  } else if (t === "baum") {
    [["RR", "RR"], ["RB", "RB"], ["BR", "BR"], ["BB", "BB"], ["ver", "RB | BR"], ["gl", "RR | BB"]].forEach(([k, l]) => A.push([k, l, z2.sel === k]));
    R.push(["r", "Rote", 1, 8, 1, z2.r, C.rot], ["b", "Blaue", 1, 8, 1, z2.b, C.blau]); O.push(["mit", "mit Zurücklegen", z2.mit], ["ohne", "ohne Zurücklegen", !z2.mit]);
  } else if (t === "tafel") {
    R.push(["prev", "Kranke", .5, 50, .5, z3.prev, C.rot], ["sens", "Erkennt Kranke", 50, 100, 1, z3.sens, C.petrol], ["spez", "Erkennt Gesunde", 50, 100, 1, z3.spez, C.blau]);
  } else {
    [["genau", "genau k"], ["hoechstens", "höchstens k"], ["mindestens", "mindestens k"]].forEach(([k, l]) => A.push([k, l, z4.modus === k]));
    R.push(["n", "Versuche n", 1, 100, 1, z4.n, C.marine], ["p", "Wahrsch. p", .05, .95, .05, z4.p, C.petrol], ["k", "Stelle k", 0, z4.n, 1, z4.k, C.rot]);
  }
  $("auswahl").hidden = !A.length;
  $("auswahl").innerHTML = A.map(([k, l, an]) => `<button type="button" data-a="${k}" aria-pressed="${an}">${l}</button>`).join("");
  $("regler").innerHTML = R.map(([k, lab, mn, mx, stp, v, col]) => `<div class="reihe" style="--c:${col}"><label for="r-${k}">${lab}</label><input type="range" id="r-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${stp}" value="${v}" aria-label="${lab}"><output for="r-${k}" id="o-${k}"></output></div>`).join("");
  $("optionen").hidden = !O.length;
  $("optionen").innerHTML = O.map(([k, l, an]) => `<button type="button" data-o="${k}" ${an === undefined ? "" : `aria-pressed="${an}"`}>${l}</button>`).join("");
  $("regler").querySelectorAll("input").forEach(i => i.addEventListener("input", () => {
    const k = i.dataset.k, v = +i.value;
    if (k === "pu") { z1.pu = v; neuZufall(); } else if (k === "r") z2.r = v; else if (k === "b") z2.b = v;
    else if (k === "prev") z3.prev = v; else if (k === "sens") z3.sens = v; else if (k === "spez") z3.spez = v;
    else if (k === "n") { z4.n = v; if (z4.k > v) z4.k = v; $("r-k").max = v; $("r-k").value = z4.k; } else if (k === "p") z4.p = v; else if (k === "k") z4.k = v;
    anzeigen();
  }));
}
$("auswahl").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const k = b.dataset.a;
  if (z.tab === "zufall") { neuZufall(k); baue(); } else if (z.tab === "baum") { z2.sel = z2.sel === k ? null : k; baue(); } else { z4.modus = k; baue(); }
  anzeigen();
});
$("optionen").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const k = b.dataset.o;
  if (z.tab === "zufall") { if (k === "neu") neuZufall(); else wuerfeln(+k.slice(1)); } else { z2.mit = k === "mit"; baue(); }
  anzeigen();
});
$("tabs").innerHTML = TABS.map(([k, n, kl]) => `<button type="button" data-tab="${k}" aria-pressed="${k === z.tab}"><span>${n}</span><small>${kl}</small></button>`).join("");
$("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; z.tab = b.dataset.tab; baue(); anzeigen(); });

/* ---------- Lernweg und Prüfkarten ---------- */
const WEG = [
  ["Klasse 5–7", "Zufall und Häufigkeit", "Wirf Münze und Würfel viele Male. Die relative Häufigkeit nähert sich der Wahrscheinlichkeit, aber nie ohne Schwankung.", () => { setzeTab("zufall"); neuZufall("muenze"); wuerfeln(100); }],
  ["Klasse 7–10", "Baumdiagramm", "Zwei Züge aus der Urne. Entlang eines Pfads wird multipliziert, verschiedene Pfade werden addiert.", () => { setzeTab("baum"); z2.sel = "RB"; }],
  ["Klasse 10–13", "Bedingte Wahrscheinlichkeit", "Test und Krankheit als 1000 Personen. Die Vierfeldertafel zeigt, was „positiv“ wirklich bedeutet.", () => { setzeTab("tafel"); }],
  ["Klasse 11–13", "Binomialverteilung", "n Versuche mit gleichem p. Erwartungswert, Streuung und die Wahrscheinlichkeit einzelner Werte.", () => { setzeTab("bino"); }]
];
const KARTEN = [
  ["Nach fünfmal Kopf muss Zahl kommen.", "<b>Nein.</b> Die Münze hat kein Gedächtnis. Im Modell folgt auf drei Kopf in Folge wieder Kopf in etwa der Hälfte der Fälle (Wert „Nach 3× Kopf folgt Kopf“).", () => { setzeTab("zufall"); neuZufall("muenze"); wuerfeln(5000); }],
  ["Je mehr Versuche, desto kleiner der Abstand zwischen Treffern und Erwartung.", "<b>Nur relativ.</b> Der Anteil nähert sich der Wahrscheinlichkeit, der Abstand der Anzahlen (Treffer − n·p) kann dagegen wachsen. Vergleiche beide Werte nach 100 und nach 1000 Versuchen.", () => { setzeTab("zufall"); neuZufall("muenze"); wuerfeln(1000); }],
  ["Bei sechs Würfen kommt bestimmt eine 6.", "<b>Nein.</b> Die Wahrscheinlichkeit für mindestens eine 6 in sechs Würfen ist 1 − (5/6)⁶ ≈ 66,5 %. In etwa jedem dritten Fall kommt keine 6. Probiere es mehrmals mit „Neu“ und 6 Würfen.", () => { setzeTab("zufall"); neuZufall("wuerfel"); wuerfeln(6); }],
  ["Beim zweiten Zug ist die Wahrscheinlichkeit dieselbe wie beim ersten.", "<b>Nur mit Zurücklegen.</b> Ohne Zurücklegen ändert sich die Urne: Nach Rot sind weniger rote Kugeln übrig, die zweite Stufe zeigt andere Brüche.", () => { setzeTab("baum"); z2.r = 3; z2.b = 5; z2.mit = false; z2.sel = null; baue(); }],
  ["Entlang eines Pfads werden die Wahrscheinlichkeiten addiert.", "<b>Nein, multipliziert.</b> Der Pfad RR hat die Wahrscheinlichkeit (3/8) · (3/8). Addiert wird erst, wenn mehrere Pfade zum gesuchten Ereignis gehören.", () => { setzeTab("baum"); z2.r = 3; z2.b = 5; z2.mit = true; z2.sel = "RR"; baue(); }],
  ["Für zwei verschiedene Farben genügt der Pfad Rot–Blau.", "<b>Nein.</b> Auch Blau–Rot zählt. Beide Pfade werden addiert: (3/8)·(5/8) + (5/8)·(3/8).", () => { setzeTab("baum"); z2.r = 3; z2.b = 5; z2.mit = true; z2.sel = "ver"; baue(); }],
  ["Ein Test mit 99 % Sicherheit heißt: Positiv bedeutet zu 99 % krank.", "<b>Nein.</b> Bei nur 1 % Kranken sind unter den Positiven viele Gesunde (Fehlalarme). Im Modell ist nur etwa jede sechste positive Person krank.", () => { setzeTab("tafel"); Object.assign(z3, { prev: 1, sens: 99, spez: 95 }); baue(); }],
  ["„Positiv, wenn krank“ ist dasselbe wie „krank, wenn positiv“.", "<b>Nein.</b> P(positiv | krank) ist die Sensitivität (hier 99 %), P(krank | positiv) hängt von der Zahl der Kranken ab. Vergleiche beide Werte und verändere die Zahl der Kranken.", () => { setzeTab("tafel"); Object.assign(z3, { prev: 1, sens: 99, spez: 95 }); baue(); }],
  ["Bei 100 Münzwürfen kommt genau 50-mal Kopf.", "<b>Nein.</b> 50 ist der häufigste Wert, tritt aber nur mit knapp 8 % ein. Die Anzahl streut um 50.", () => { setzeTab("bino"); Object.assign(z4, { n: 100, p: .5, k: 50, modus: "genau" }); baue(); }],
  ["Bei p = 0,1 und 10 Versuchen tritt das Ereignis bestimmt einmal ein.", "<b>Nein.</b> Die Wahrscheinlichkeit für mindestens einmal ist 1 − 0,9¹⁰ ≈ 65 %. In etwa jedem dritten Fall tritt es gar nicht ein.", () => { setzeTab("bino"); Object.assign(z4, { n: 10, p: .1, k: 1, modus: "mindestens" }); baue(); }]
];
function setzeTab(t) { z.tab = t; baue(); }
const zumModell = () => document.querySelector(".held").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
$("schritte").innerHTML = WEG.map(([kl, t, text], i) => `<li><span class="kl">${kl}</span><b>${t}</b><p>${text}</p><button type="button" class="knopf" data-w="${i}">Zeigen</button></li>`).join("");
$("schritte").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (!b) return; WEG[+b.dataset.w][3](); baue(); anzeigen(); zumModell(); });
$("karten").innerHTML = KARTEN.map(([q, a], i) => `<div class="karte"><q>${q}</q><p class="loes" id="l${i}" hidden>${a}</p><button type="button" class="knopf" data-k="${i}">Im Modell prüfen</button></div>`).join("");
$("karten").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; const i = +b.dataset.k; $("l" + i).hidden = false; KARTEN[i][2](); baue(); anzeigen(); zumModell(); });

neuZufall(); baue(); anzeigen();
new ResizeObserver(() => anzeigen()).observe($("box1"));
document.fonts?.ready.then(anzeigen);
}
