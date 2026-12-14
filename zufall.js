"use strict";
/* Bereich Zufall und Wahrscheinlichkeit (Klasse 5–13) */
{
const { F, fmt, pct, clamp, fr, T, FR, FRw, L, C, R, szene, schild } = MW;
const TOP = 72;

const GER = {
  muenze: { name: "Münze", lab: ["Kopf", "Zahl"], p: () => [.5, .5], col: [F.gold, F.mint], ziel: 0, kurz: "Kopf" },
  wuerfel: { name: "Würfel", lab: ["1", "2", "3", "4", "5", "6"], p: () => Array(6).fill(1 / 6), col: [F.a, F.gold, F.mint, F.sky, F.b, "#e7a4c8"], ziel: 5, kurz: "6" },
  urne: { name: "Urne", lab: ["Rot", "Blau"], p: () => [z1.pu, 1 - z1.pu], col: [F.a, F.sky], ziel: 0, kurz: "Rot" }
};
const z1 = { ger: "muenze", pu: .3, res: [], cnt: [0, 0], h: [], sN: 0, sH: 0 };
const z2 = { r: 3, b: 5, mit: false, sel: null };
const z3 = { prev: 1, sens: 99, spez: 95 };
const z4 = { n: 20, p: .5, k: 10, modus: "genau" };

let anim = null;
function neu(ger = z1.ger) {
  if (anim) { cancelAnimationFrame(anim.id); anim = null; } // offene Würfe des alten Geräts verwerfen
  z1.ger = ger; z1.res = []; z1.cnt = Array(GER[ger].lab.length).fill(0); z1.h = []; z1.sN = 0; z1.sH = 0; }
function einmal() {
  const G = GER[z1.ger], p = G.p(); let u = Math.random(), j = 0;
  while (j < p.length - 1 && u >= p[j]) { u -= p[j]; j++; }
  const Ln = z1.res.length; if (Ln >= 3 && z1.res[Ln - 1] === G.ziel && z1.res[Ln - 2] === G.ziel && z1.res[Ln - 3] === G.ziel) { z1.sN++; if (j === G.ziel) z1.sH++; }
  z1.res.push(j); z1.cnt[j]++; z1.h.push(z1.cnt[G.ziel] / z1.res.length);
}
function wuerfeln(k, sofort) {
  if (anim) { anim.rest && Array.from({ length: anim.rest }, einmal); cancelAnimationFrame(anim.id); anim = null; }
  if (sofort || MW.still || k < 10) { for (let i = 0; i < k; i++) einmal(); return; }
  const schritte = 36, je = Math.ceil(k / schritte); anim = { rest: k };
  const lauf = () => { const m = Math.min(je, anim.rest); for (let i = 0; i < m; i++) einmal(); anim.rest -= m; MW.neuZeichnen(); if (anim.rest > 0) anim.id = requestAnimationFrame(lauf); else anim = null; };
  anim.id = requestAnimationFrame(lauf);
}
neu(); wuerfeln(20, true);

/* Ein Zufallsgerät-Ausgang als Gegenstand */
function marke(x, y, t, j) {
  const g = z1.ger;
  if (g === "muenze") return C(x, y, t / 2, j ? F.mint : F.gold, `stroke="${F.tafel}" stroke-width="2"`) + T(x, y + t * .2, j ? "Z" : "K", { s: t * .52, a: "middle", f: F.tafel, w: 700 });
  if (g === "urne") return C(x, y, t / 2, j ? F.sky : F.a) + C(x - t * .15, y - t * .15, t * .12, "rgba(255,255,255,.45)");
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[j + 1];
  return R(x - t / 2, y - t / 2, t, t, j === 5 ? F.gold : F.kreide, 'rx="5"') + pips.map(([a, b]) => C(x + a * t * .26, y + b * t * .26, t * .09, F.tafel)).join("");
}

/* ---------- 1. Zufall ---------- */
const vZufall = {
  id: "zufall", name: "Zufall", kl: "Kl. 5–7",
  etikett: () => `${GER[z1.ger].name} · <span class="zahl">n = ${z1.res.length}</span>`,
  erklaer() {
    const G = GER[z1.ger], n = z1.res.length, k = z1.cnt[G.ziel], pt = G.p()[G.ziel], h = n ? k / n : NaN;
    if (!n) return `<b>Wirf los:</b> Jeder Knopf wiederholt den Versuch. Gestrichelt steht, was die Wahrscheinlichkeit erwarten lässt.`;
    return `<b>Nach ${n} Versuchen:</b> „${G.kurz}“ kam ${k}-mal, das sind ${pct(h)}. Mit mehr Versuchen rückt der Anteil an ${pct(pt)} heran, die Kurve wird ruhiger.` +
      (z1.sN >= 5 ? ` Nach drei „${G.kurz}“ in Folge kam ${z1.sN}-mal ein weiterer Versuch, davon ${z1.sH}-mal wieder „${G.kurz}“: Der Zufall gleicht nichts aus.` : "");
  },
  svg(W, H) {
    const G = GER[z1.ger], p = G.p(), n = z1.res.length, k = G.lab.length, hs = z1.cnt.map(c => n ? c / n : 0);
    const t = W < 500 ? 22 : 28, m = Math.max(1, Math.floor((W - 64) / (t + 8))), last = z1.res.slice(-m), yT = TOP + 6 + t / 2;
    let s = T(W - 32, yT - t / 2 - 10, "neuester Wurf →", { s: 12, a: "end", f: F.leise });
    last.forEach((j, i) => { s += marke(W - 32 - t / 2 - (last.length - 1 - i) * (t + 8), yT + 6, t, j); });
    // Balken
    const avail = H - yT - t, bh = avail * .5, b0 = yT + t + 24, b1 = b0 + bh - 26, ymax = Math.max(.25, 1.3 * Math.max(...p, ...hs)), Y = v => b1 - v / ymax * (b1 - b0 - 10);
    const x0 = 56, bw = (W - x0 - 32) / k;
    s += L(x0 - 8, b1, W - 32, b1, F.schwach, 1.5);
    for (let i = 0; i < k; i++) {
      const x = x0 + i * bw + bw * .18, ww = bw * .64;
      s += R(x, Y(hs[i]), ww, b1 - Y(hs[i]), G.col[i], 'rx="5"') + L(x - 6, Y(p[i]), x + ww + 6, Y(p[i]), F.kreide, 2, 'stroke-dasharray="6 5"');
      if (n) s += T(x + ww / 2, Math.min(Y(hs[i]), Y(p[i])) - 8, pct(hs[i], hs[i] < .1 ? 1 : 0), { s: 13, a: "middle", f: F.kreide, k: "z h" });
      s += T(x + ww / 2, b1 + 18, G.lab[i], { s: 13, a: "middle", f: F.leise, w: 600 });
    }
    s += T(16, b0 + 4, "Anteil", { s: 12, f: F.leise }) + `<g data-klick="wurf">${R(x0 - 8, b0 - 10, W - x0 - 24, b1 - b0 + 34, "rgba(0,0,0,0)")}</g>`;
    // Verlauf des Anteils
    const v0 = b1 + 40, v1 = H - 40; if (v1 - v0 < 50) return s;
    const pt = p[G.ziel], lo = Math.max(0, pt - .3), hi = Math.min(1, pt + .3), mx = Math.max(1, Math.log10(Math.max(n, 10)));
    const X = i => x0 + Math.log10(i) / mx * (W - x0 - 32), Yv = v => v1 - (clamp(v, lo, hi) - lo) / (hi - lo) * (v1 - v0);
    if (n) { const st = Math.max(1, Math.floor(n / 240)); let d = ""; for (let i = 1; i <= n; i += st) d += (i === 1 ? "M" : "L") + X(i).toFixed(1) + " " + Yv(pt + 2 * Math.sqrt(pt * (1 - pt) / i)).toFixed(1); for (let i = n; i >= 1; i -= st) d += "L" + X(i).toFixed(1) + " " + Yv(pt - 2 * Math.sqrt(pt * (1 - pt) / i)).toFixed(1); s += `<path d="${d}Z" fill="${F.kreide}" opacity=".06"/>`; }
    s += L(x0, Yv(pt), W - 32, Yv(pt), F.kreide, 2, 'stroke-dasharray="6 5"') + L(x0, v1, W - 32, v1, F.schwach, 1.5);
    for (let e = 0; e <= mx + 1e-9; e++) s += T(X(10 ** e), v1 + 18, fmt(10 ** e, 0), { s: 12, a: "middle", f: F.leise, k: "z" });
    if (n) { const st = Math.max(1, Math.floor(n / 500)); let d = ""; for (let i = 1; i <= n; i += st) d += (i === 1 ? "M" : "L") + X(i).toFixed(1) + " " + Yv(z1.h[i - 1]).toFixed(1); d += "L" + X(n).toFixed(1) + " " + Yv(z1.h[n - 1]).toFixed(1); s += `<path d="${d}" fill="none" stroke="${G.col[G.ziel]}" stroke-width="2.5" stroke-linejoin="round"/>` + C(X(n), Yv(z1.h[n - 1]), 5, G.col[G.ziel]); }
    s += T(16, v0 + 4, `Anteil „${G.kurz}“`, { s: 12, f: F.leise }) + T(W - 32, v0 + 4, `${pct(pt, 0)}`, { s: 12, a: "end", f: F.kreide, k: "z" }) + T(x0, v1 + 18, "", {});
    return s + T(W - 32, v1 - 8, "Versuche (logarithmisch)", { s: 11, a: "end", f: F.leise });
  },
  tipp: "Balken antippen: ein Wurf",
  klick(k) { if (k === "wurf") wuerfeln(1); },
  werte() {
    const G = GER[z1.ger], n = z1.res.length, k = z1.cnt[G.ziel], pt = G.p()[G.ziel];
    return [["g", `Anteil „${G.kurz}“`, n ? pct(k / n) : "–"], ["", "Wahrscheinlichkeit", pct(pt)],
      ["a", `„${G.kurz}“ minus erwartete Anzahl`, n ? fmt(k - n * pt, 1) : "–"], ["m", `nach 3× „${G.kurz}“ wieder „${G.kurz}“`, z1.sN ? `${z1.sH} von ${z1.sN}` : "noch keine Serie"]];
  },
  szene() {
    const G = GER[z1.ger], leer = !z1.res.length, j = leer ? 0 : z1.res[z1.res.length - 1], ink = "#1f2a2c";
    let gross;
    if (leer && z1.ger !== "urne") gross = `<ellipse cx="160" cy="116" rx="46" ry="8" fill="rgba(0,0,0,.18)"/>` + (z1.ger === "muenze" ? `<circle cx="160" cy="72" r="40" fill="none" stroke="${ink}" stroke-width="3" stroke-dasharray="7 6" opacity=".45"/>` : `<rect x="122" y="34" width="76" height="76" rx="14" fill="none" stroke="${ink}" stroke-width="3" stroke-dasharray="7 6" opacity=".45"/>`) + `<text x="160" y="84" text-anchor="middle" font-size="30" font-weight="700" fill="${ink}" opacity=".45">?</text>`;
    else if (z1.ger === "muenze") gross = `<ellipse cx="160" cy="114" rx="44" ry="8" fill="rgba(0,0,0,.18)"/><circle cx="160" cy="72" r="40" fill="${j ? "#7fd3b8" : "#f2c766"}" stroke="${ink}" stroke-width="3"/><circle cx="160" cy="72" r="31" fill="none" stroke="${ink}" stroke-width="1.5" opacity=".4"/><text x="160" y="84" text-anchor="middle" font-size="34" font-weight="700" fill="${ink}">${j ? "Z" : "K"}</text>`;
    else if (z1.ger === "wuerfel") { const pp = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[j + 1]; gross = `<ellipse cx="160" cy="116" rx="46" ry="8" fill="rgba(0,0,0,.18)"/><g transform="rotate(-8 160 72)"><rect x="122" y="34" width="76" height="76" rx="14" fill="#fff" stroke="${ink}" stroke-width="3"/>${pp.map(([a, b]) => `<circle cx="${160 + a * 20}" cy="${72 + b * 20}" r="7" fill="${j === 5 ? "#e0674a" : ink}"/>`).join("")}</g>`; }
    else { const nR = Math.round(z1.pu * 10); gross = `<path d="M96 40 h96 v8 h-8 v58 a10 10 0 0 1 -10 10 h-60 a10 10 0 0 1 -10 -10 v-58 h-8z" fill="#f4f8fb" stroke="${ink}" stroke-width="3"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${118 + (i % 5) * 13}" cy="${100 - Math.floor(i / 5) * 14}" r="6" fill="${i < nR ? "#e0674a" : "#2f7bd6"}"/>`).join("")}${leer ? `<circle cx="232" cy="92" r="18" fill="none" stroke="${ink}" stroke-width="2.5" stroke-dasharray="5 4" opacity=".5"/><text x="232" y="128" text-anchor="middle" font-size="12" fill="${ink}">noch nichts gezogen</text>` : `<circle cx="232" cy="92" r="18" fill="${j ? "#2f7bd6" : "#e0674a"}" stroke="${ink}" stroke-width="2.5"/><text x="232" y="128" text-anchor="middle" font-size="12" fill="${ink}">gezogen</text>`}`; }
    const satz = z1.ger === "urne" ? `In der Urne sind ${pct(z1.pu, 0)} der Kugeln rot. Nach jedem Zug kommt die Kugel zurück: Jeder Zug beginnt von vorn.` : z1.ger === "muenze" ? "Eine Münze hat kein Gedächtnis: Kopf und Zahl sind bei jedem Wurf gleich wahrscheinlich, auch nach einer langen Serie." : "Ein fairer Würfel zeigt jede Zahl mit der Wahrscheinlichkeit 1/6, egal was vorher fiel.";
    return { bild: szene(`<rect width="320" height="140" fill="#e4efe9"/><rect y="112" width="320" height="28" fill="#b88a5a"/>${schild(12, 12, z1.ger === "muenze" ? "Münzwurf" : z1.ger === "wuerfel" ? "Würfeln" : "Ziehen mit Zurücklegen", z1.ger === "urne" ? 178 : 96)}${gross}<text x="300" y="34" text-anchor="end" font-size="12" fill="${ink}">${leer ? "noch kein Wurf" : "letzter Versuch"}</text>`), satz };
  },
  steuer() {
    const o = [{ seg: [["muenze", "Münze"], ["wuerfel", "Würfel"], ["urne", "Urne"]], wert: z1.ger, set: g => { neu(g); wuerfeln(20, true); } }];
    if (z1.ger === "urne") o.push({ regler: "pu", label: "Anteil Rot", min: .1, max: .9, step: .1, wert: z1.pu, farbe: "var(--a)", text: pct(z1.pu, 0), set: v => { z1.pu = v; neu(); wuerfeln(20, true); } });
    o.push({ knoepfe: [["1×", () => wuerfeln(1)], ["10×", () => wuerfeln(10)], ["100×", () => wuerfeln(100)], ["1000×", () => wuerfeln(1000)], ["Neu", () => neu()]], n: 5 });
    return o;
  }
};

/* ---------- 2. Baumdiagramm ---------- */
function baumDaten() {
  const t = z2.r + z2.b, Lz = [];
  for (const e of ["R", "B"]) for (const s of ["R", "B"]) {
    const n1 = e === "R" ? z2.r : z2.b, rr = z2.r - (z2.mit ? 0 : e === "R" ? 1 : 0), bb = z2.b - (z2.mit ? 0 : e === "B" ? 1 : 0), t2 = rr + bb, n2 = s === "R" ? rr : bb;
    Lz.push({ k: e + s, n1, t1: t, n2, t2, p: t2 ? n1 / t * n2 / t2 : 0 });
  }
  return Lz;
}
const auswahl = () => { const s = z2.sel; if (!s) return new Set(); if (s === "ver") return new Set(["RB", "BR"]); if (s === "gl") return new Set(["RR", "BB"]); return new Set([s]); };
const vBaum = {
  id: "baum", name: "Baum", kl: "Kl. 7–10",
  etikett() { const sel = auswahl(), Lz = baumDaten(); return sel.size ? `P(${[...sel].join(" oder ")}) = <span class="zahl">${pct(Lz.filter(l => sel.has(l.k)).reduce((a, l) => a + l.p, 0))}</span>` : `Zwei Züge ${z2.mit ? "mit" : "ohne"} Zurücklegen`; },
  erklaer() {
    const Lz = baumDaten(), sel = auswahl(), t = z2.r + z2.b;
    if (!sel.size) return z2.mit ? `<b>Mit Zurücklegen</b> sieht die Urne beim zweiten Zug aus wie beim ersten: wieder ${fr(z2.r, t)} rot. Tippe auf einen Pfad.` : `<b>Ohne Zurücklegen</b> fehlt beim zweiten Zug eine Kugel: Nach Rot sind ${z2.r - 1} rote von ${t - 1} übrig, nach Blau ${z2.r} rote von ${t - 1}. Tippe auf einen Pfad.`;
    if (sel.size === 1) { const l = Lz.find(x => sel.has(x.k)); return `<b>Entlang eines Pfads wird multipliziert:</b> ${fr(l.n1, l.t1)} · ${fr(l.n2, l.t2)} = ${pct(l.p)}.`; }
    const ls = Lz.filter(l => sel.has(l.k)); return `<b>Verschiedene Pfade werden addiert:</b> ${ls.map(l => pct(l.p)).join(" + ")} = ${pct(ls.reduce((a, l) => a + l.p, 0))}.`;
  },
  svg(W, H) {
    const Lz = baumDaten(), sel = auswahl(), t = z2.r + z2.b, eng = W < 560;
    const top = TOP + 8, bot = H - 20, ys = [0, 1, 2, 3].map(i => top + (i + .5) * (bot - top) / 4), y1 = [(ys[0] + ys[1]) / 2, (ys[2] + ys[3]) / 2], yr = (top + bot) / 2;
    const xr = 40, x1 = W * (eng ? .3 : .3), x2 = W * (eng ? .58 : .56);
    let s = "";
    const kante = (xa, ya, xb, yb, an, z, n, oben) => {
      const mx = (xa + xb) / 2, my = (ya + yb) / 2, s0 = eng ? 17 : 20;
      return L(xa, ya, xb, yb, an ? F.gold : F.schwach, an ? 4 : 2) + FR(mx + (oben ? -14 : 14), my + (oben ? -10 : 22), z, n, s0, an ? F.gold : F.kreide);
    };
    ["R", "B"].forEach((e, i) => { const an = Lz.some(l => l.k[0] === e && sel.has(l.k)); s += kante(xr, yr, x1, y1[i], an, e === "R" ? z2.r : z2.b, t, i === 0); });
    Lz.forEach((l, i) => { s += kante(x1, y1[l.k[0] === "R" ? 0 : 1], x2, ys[i], sel.has(l.k), l.n2, l.t2, i % 2 === 0); });
    s += C(xr, yr, 16, "rgba(243,239,230,.12)", `stroke="${F.kreide}" stroke-width="2"`) + T(xr, yr + 36, "Start", { s: 12, a: "middle", f: F.leise });
    s += C(x1, y1[0], 13, F.a) + C(x1, y1[1], 13, F.sky);
    Lz.forEach((l, i) => {
      const an = sel.has(l.k), y = ys[i];
      s += `<g data-klick="${l.k}">` + R(x2 - 24, y - 24, W - x2 + 12, 48, an ? "rgba(246,196,83,.14)" : "rgba(0,0,0,0)", 'rx="10"');
      s += C(x2, y, 12, l.k[1] === "R" ? F.a : F.sky) + C(x2 + 30, y, 8, l.k[0] === "R" ? F.a : F.sky) + C(x2 + 50, y, 8, l.k[1] === "R" ? F.a : F.sky);
      s += T(W - 24, y + 7, pct(l.p), { s: eng ? 16 : 19, a: "end", f: an ? F.gold : F.kreide, w: 700, k: "z" });
      if (!eng) s += T(x2 + 72, y + 6, `${l.n1}/${l.t1} · ${l.n2}/${l.t2}`, { s: 15, f: F.leise, k: "m" });
      s += "</g>";
    });
    return s;
  },
  tipp: "Pfad antippen",
  klick(k) { z2.sel = z2.sel === k ? null : k; },
  werte() { const Lz = baumDaten(); return Lz.map(l => [l.k === "RR" ? "a" : l.k === "BB" ? "s" : "b", `P(${l.k})`, pct(l.p)]); },
  szene() {
    const t = z2.r + z2.b, sel = auswahl(), ink = "#1f2a2c", pf = sel.size === 1 ? [...sel][0] : null, pfs = sel.size === 2 ? [...sel] : [];
    const kugeln = Array.from({ length: t }, (_, i) => `<circle cx="${100 + (i % 4) * 18 + (Math.floor(i / 4) % 2) * 6}" cy="${106 - Math.floor(i / 4) * 16}" r="8" fill="${i < z2.r ? "#e0674a" : "#2f7bd6"}" stroke="${ink}" stroke-width="1.5"/>`).join("");
    const ball = (x, y, c) => `<circle cx="${x}" cy="${y}" r="12" fill="${c === "R" ? "#e0674a" : "#2f7bd6"}" stroke="${ink}" stroke-width="2"/>`;
    const gezogen = pfs.length ? `<text x="214" y="46" text-anchor="middle" font-size="11" fill="${ink}">1. Zug</text><text x="250" y="46" text-anchor="middle" font-size="11" fill="${ink}">2. Zug</text>` + pfs.map((q, i) => ball(214, 66 + i * 42, q[0]) + ball(250, 66 + i * 42, q[1])).join("") + `<text x="232" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="${ink}">oder</text>` : pf ? [0, 1].map(i => `<circle cx="${230 + i * 46}" cy="96" r="13" fill="${pf[i] === "R" ? "#e0674a" : "#2f7bd6"}" stroke="${ink}" stroke-width="2"/><text x="${230 + i * 46}" y="126" text-anchor="middle" font-size="11" fill="${ink}">${i + 1}. Zug</text>`).join("") : `<text x="253" y="100" text-anchor="middle" font-size="13" fill="${ink}">Pfad antippen</text>`;
    return { bild: szene(`<rect width="320" height="140" fill="#e4efe9"/><path d="M80 40 h96 v8 h-8 v62 a10 10 0 0 1 -10 10 h-60 a10 10 0 0 1 -10 -10 v-62 h-8z" fill="#f4f8fb" stroke="${ink}" stroke-width="3"/>${kugeln}${schild(12, 8, "Urne", 64)}${gezogen}`),
      satz: `In der Urne liegen ${z2.r} rote und ${z2.b} blaue Kugeln. Du ziehst zweimal, ${z2.mit ? "die erste Kugel kommt zurück" : "die erste Kugel bleibt draußen"}.` };
  },
  steuer() {
    return [{ seg: [["mit", "mit Zurücklegen"], ["ohne", "ohne Zurücklegen"]], wert: z2.mit ? "mit" : "ohne", set: v => z2.mit = v === "mit" },
      { regler: "r", label: "Rote", min: 1, max: 8, step: 1, wert: z2.r, farbe: "var(--a)", text: z2.r, set: v => z2.r = v },
      { regler: "b", label: "Blaue", min: 1, max: 8, step: 1, wert: z2.b, farbe: "var(--sky)", text: z2.b, set: v => z2.b = v },
      { knoepfe: [["RR", "RR"], ["RB", "RB"], ["BR", "BR"], ["BB", "BB"], ["ver", "RB oder BR"], ["gl", "RR oder BB"]].map(([k, l]) => [l, () => z2.sel = z2.sel === k ? null : k, z2.sel === k]), n: 3 }];
  }
};

/* ---------- 3. Test und Krankheit (Vierfeldertafel) ---------- */
function tafelDaten() {
  const N = 10000, k = Math.round(N * z3.prev / 100), TP = Math.round(k * z3.sens / 100), FN = k - TP, g = N - k, TN = Math.round(g * z3.spez / 100), FP = g - TN, pos = TP + FP;
  const gerundet = (k * z3.sens) % 100 !== 0 || (g * z3.spez) % 100 !== 0;   // bei 10 000 meist exakt, sonst ehrlich sagen
  const p10 = x => x > 0 ? Math.max(1, Math.round(x / 10)) : 0, P = { TP: p10(TP), FP: p10(FP), FN: p10(FN), TN: p10(TN) };   // Punktbild: 1 Punkt = 10 Personen
  return { N, k, TP, FN, g, TN, FP, pos, neg: FN + TN, ppv: pos ? TP / pos : NaN, gerundet, P };
}
const vTafel = {
  id: "tafel", name: "Test", kl: "Kl. 10–13",
  etikett() { const D = tafelDaten(); return `P(krank | positiv) = <span class="zahl">${pct(D.ppv)}</span>`; },
  erklaer() {
    const D = tafelDaten();
    const rund = D.gerundet ? " (Werte auf ganze Personen gerundet.)" : "";
    if (!D.pos) return `<b>Kein Test ist positiv.</b> Dann lässt sich „krank, wenn positiv“ nicht berechnen.${rund}`;
    if (!D.FP) return `<b>Alle ${D.pos} positiven Tests sind wirklich krank</b> – es gibt keine Fehlalarme. Senke „erkennt Gesunde“ oder die Zahl der Kranken: Dann trennen sich „positiv, wenn krank“ und „krank, wenn positiv“.${rund}`;
    const kopf = `<b>Von ${D.pos} positiven Tests sind ${D.TP < D.FP ? "nur " : ""}${D.TP} wirklich krank.</b>`;
    const grund = D.FP > D.TP
      ? `Weil es mehr Gesunde gibt, schlägt er bei ihnen öfter fälschlich an (${D.FP}-mal) als bei den Kranken richtig (${D.TP}-mal).`
      : D.FP === D.TP
        ? `Fehlalarme (${D.FP}) sind genauso häufig wie echte Treffer: Ein positiver Test stimmt nur in der Hälfte der Fälle.`
        : `Fehlalarme (${D.FP}) sind hier seltener als echte Treffer (${D.TP}), deshalb stimmt ein positiver Test meistens.`;
    return `${kopf} Der Test erkennt ${z3.sens} % der Kranken. ${grund} „Positiv, wenn krank“ ist nicht „krank, wenn positiv“.${rund}`;
  },
  svg(W, H) {
    const D = tafelDaten(), kompakt = H <= 520, tabH = kompakt ? 84 : 118, top = TOP + 44, AH = H - top - (W < 560 ? 52 : 34) - tabH, AW = W - 64;
    let best = { c: 0 };
    const pp = D.P.TP + D.P.FP, pn = D.P.FN + D.P.TN;
    for (let rw = 6; rw <= 60; rw++) { const cols = Math.ceil(pp / rw) + Math.ceil(pn / rw) + 2, c = Math.min(AW / cols, AH / rw); if (c > best.c) best = { c, rw }; }
    const { c, rw } = best, r = c * .36, pc = Math.ceil(pp / rw), x0 = 32, xn = x0 + (pc + 2) * c;
    let s = "";
    const dot = (i, x, fill, f) => { const cx = x + (Math.floor(i / rw) + .5) * c, cy = top + (i % rw + .5) * c; return fill ? C(cx, cy, r, f) : C(cx, cy, r * .8, "none", `stroke="${f}" stroke-width="${Math.max(1, c * .13).toFixed(1)}"`); };
    for (let i = 0; i < pp; i++) s += dot(i, x0, true, i < D.P.TP ? F.a : F.sky);
    for (let i = 0; i < pn; i++) s += dot(i, xn, false, i < D.P.FN ? F.a : F.sky);
    s += T(x0, top - 26, `Test positiv: ${D.pos}`, { s: 15, f: F.kreide, w: 700 }) + T(x0, top - 8, `davon krank: ${D.TP}`, { s: 13, f: F.a, w: 600 });
    s += T(W - 32, top - 26, `Test negativ: ${D.neg}`, { s: 15, a: "end", f: F.kreide, w: 700 }) + T(W - 32, top - 8, `davon krank: ${D.FN}`, { s: 13, a: "end", f: F.a, w: 600 });
    const yl = top + rw * c + 22;
    const leg = W < 560 ? "gefüllt: pos. · Ring: neg. · 1 Punkt = 10 Pers." : "gefüllt: positiv · Ring: negativ · 1 Punkt = 10 Personen";
    s += C(x0 + 6, yl - 5, 6, F.a) + T(x0 + 18, yl, "krank", { s: 13, f: F.leise }) + C(x0 + 82, yl - 5, 6, F.sky) + T(x0 + 94, yl, "gesund", { s: 13, f: F.leise }) + T(W < 560 ? x0 : W - 32, W < 560 ? yl + 18 : yl, leg, { s: 13, a: W < 560 ? "start" : "end", f: F.leise });
    if (tabH) {
      const ty = yl + (W < 560 ? 18 : 0) + (kompakt ? 22 : 26), off = kompakt ? [0, 19, 38, 57] : [0, 30, 58, 86], cw = Math.min(150, (W - 64) / 4), tx = x0, row = (y, cells, fs) => cells.map((v, i) => T(tx + (i + .5) * cw + (i ? 0 : -cw * .25), y, v, { s: kompakt ? 12.5 : 14, a: "middle", f: fs[i] || F.kreide, w: i ? 600 : 500, k: i ? "z" : "" })).join("");
      s += L(tx, ty + (kompakt ? 5 : 8), tx + 4 * cw, ty + (kompakt ? 5 : 8), F.schwach, 1) + row(ty, ["", "positiv", "negativ", "Summe"], [F.leise, F.leise, F.leise, F.leise]);
      s += row(ty + off[1], ["krank", D.TP, D.FN, D.k], [F.a, F.a, F.a]) + row(ty + off[2], ["gesund", D.FP, D.TN, D.g], [F.sky, F.sky, F.sky]) + row(ty + off[3], ["Summe", D.pos, D.neg, D.N], [F.leise]);
      s += R(tx + cw, ty + (kompakt ? 8 : 12), cw, kompakt ? 58 : 82, "rgba(246,196,83,.1)", `rx="6" stroke="${F.gold}" stroke-width="1.5"`);
    }
    return s;
  },
  werte() { const D = tafelDaten(); return [["s", "P(positiv | krank)", pct(z3.sens / 100, 0)], ["g", "P(krank | positiv)", pct(D.ppv)], ["", "Fehlalarme", `${D.FP} von ${D.pos}`], ["a", "Kranke übersehen", D.FN]]; },
  szene() {
    const D = tafelDaten(), ink = "#1f2a2c";
    return { bild: szene(`<rect width="320" height="140" fill="#e4efe9"/>${schild(12, 12, "Schnelltest", 104)}<rect x="28" y="62" width="150" height="40" rx="12" fill="#fff" stroke="${ink}" stroke-width="3"/><rect x="48" y="72" width="40" height="20" rx="4" fill="#f3e9d6" stroke="${ink}" stroke-width="1.5"/><line x1="60" y1="72" x2="60" y2="92" stroke="#c0392b" stroke-width="3"/><line x1="74" y1="72" x2="74" y2="92" stroke="#c0392b" stroke-width="3"/><circle cx="148" cy="82" r="9" fill="none" stroke="${ink}" stroke-width="2"/><text x="58" y="58" font-size="11" fill="${ink}">T   C</text><text x="252" y="64" text-anchor="middle" font-size="28" font-weight="700" fill="#c0392b">${D.TP}</text><text x="252" y="84" text-anchor="middle" font-size="12" fill="${ink}">von ${D.pos} Positiven</text><text x="252" y="100" text-anchor="middle" font-size="12" fill="${ink}">sind wirklich krank</text>`),
      satz: `Von ${D.N.toLocaleString("de-DE")} Getesteten sind ${D.k} krank. Der Test zeigt ${D.pos}-mal zwei Striche, davon ${D.FP}-mal bei Gesunden.`,
      grenze: "Die Werte hängen davon ab, wer getestet wird: Mit Krankheitszeichen ist der Anteil der Kranken viel höher." };
  },
  steuer() {
    return [{ regler: "prev", label: "Kranke", min: .5, max: 50, step: .5, wert: z3.prev, farbe: "var(--a)", text: fmt(z3.prev, 1) + " %", set: v => z3.prev = v },
      { regler: "sens", label: "erkennt Kranke", min: 50, max: 100, step: 1, wert: z3.sens, farbe: "var(--a)", text: z3.sens + " %", set: v => z3.sens = v },
      { regler: "spez", label: "erkennt Gesunde", min: 50, max: 100, step: 1, wert: z3.spez, farbe: "var(--sky)", text: z3.spez + " %", set: v => z3.spez = v }];
  }
};

/* ---------- 4. Binomialverteilung ---------- */
function binom(n, p) { const a = Array(n + 1).fill(0); a[0] = (1 - p) ** n; for (let k = 1; k <= n; k++) a[k] = a[k - 1] * (n - k + 1) / k * p / (1 - p); return a; }
const symb = () => z4.modus === "genau" ? `X = ${z4.k}` : z4.modus === "hoechstens" ? `X ≤ ${z4.k}` : `X ≥ ${z4.k}`;
const pSel = () => { const a = binom(z4.n, z4.p), w = i => z4.modus === "genau" ? i === z4.k : z4.modus === "hoechstens" ? i <= z4.k : i >= z4.k; return a.reduce((s, v, i) => s + (w(i) ? v : 0), 0); };
const vBino = {
  id: "bino", name: "Binomial", kl: "Kl. 11–13",
  etikett: () => `P(${symb()}) = <span class="zahl">${pct(pSel(), 2)}</span>`,
  erklaer() { const { n, p } = z4, a = binom(n, p), E = n * p, m = a.indexOf(Math.max(...a)); return `<b>Erwartet werden ${fmt(E, 1)} Treffer.</b> Der häufigste Wert ${m} kommt trotzdem nur mit ${pct(a[m])} vor. Die Ergebnisse streuen, typisch um ±${fmt(Math.sqrt(n * p * (1 - p)), 1)} (heller Bereich).`; },
  svg(W, H) {
    const { n, p, k, modus } = z4, a = binom(n, p), x0 = 60, x1 = W - 28, y0 = TOP + 34, y1 = H - 40, ymax = Math.max(...a) * 1.15, bw = (x1 - x0) / (n + 1), Y = v => y1 - v / ymax * (y1 - y0);
    const wahl = i => modus === "genau" ? i === k : modus === "hoechstens" ? i <= k : i >= k, E = n * p, sd = Math.sqrt(n * p * (1 - p)), X = v => x0 + (v + .5) * bw;
    let s = R(X(E - sd), y0 - 8, X(E + sd) - X(E - sd), y1 - y0 + 8, F.kreide, 'opacity=".07"');
    const st = [.01, .02, .05, .1, .2].find(v => ymax / v <= 6) || .25;
    for (let v = 0; v <= ymax; v += st) s += L(x0 - 6, Y(v), x1, Y(v), F.linie, 1) + T(x0 - 10, Y(v) + 4, fmt(v * 100, 0) + " %", { s: 12, a: "end", f: F.leise, k: "z" });
    for (let i = 0; i <= n; i++) s += R(x0 + i * bw + bw * .1, Y(a[i]), Math.max(1, bw * .8), y1 - Y(a[i]), wahl(i) ? F.a : F.mint, `rx="${Math.min(3, bw * .2)}" opacity="${wahl(i) ? 1 : .75}"`);
    for (let i = 0; i <= n; i++) s += `<g data-klick="k:${i}">${R(x0 + i * bw, y0 - 8, bw, y1 - y0 + 30, "rgba(0,0,0,0)")}</g>`;
    const step = Math.max(1, Math.ceil((n + 1) / (W < 500 ? 8 : 16)));
    for (let i = 0; i <= n; i += step) s += T(X(i), y1 + 20, i, { s: 12, a: "middle", f: F.leise, k: "z" });
    s += L(X(E), y0 - 14, X(E), y1, F.gold, 2.5, 'stroke-dasharray="6 5"') + T(clamp(X(E), 120, W - 120), y0 - 20, `Erwartungswert ${fmt(E, 1)}`, { s: 14, a: "middle", f: F.gold, w: 700, k: "h" });
    return s + T(x1, y1 + 36, "Anzahl Treffer", { s: 12, a: "end", f: F.leise });
  },
  tipp: "Balken antippen: k",
  klick(k) { z4.k = +k.split(":")[1]; },
  werte() { const { n, p } = z4, a = binom(n, p), m = a.indexOf(Math.max(...a)); return [["a", `P(${symb()})`, pct(pSel(), 2)], ["g", "Erwartungswert n · p", fmt(n * p, 2)], ["m", `häufigster Wert ${m}`, pct(a[m], 1)], ["", "Streuung σ", fmt(Math.sqrt(n * p * (1 - p)), 2)]]; },
  szene() {
    const { n, p } = z4, m = Math.min(n, 12), rnd = MW.rand(n * 1000 + Math.round(p * 100)), ink = "#1f2a2c", w = 276 / m;
    const teile = Array.from({ length: m }, (_, i) => { const bad = rnd() < p, x = 22 + i * w; return `<rect x="${x + 2}" y="72" width="${w - 4}" height="${Math.min(26, w - 4)}" rx="4" fill="${bad ? "#e0674a" : "#7fd3b8"}" stroke="${ink}" stroke-width="2"/>${bad ? `<path d="M${x + w * .3} 78 l${w * .4} ${Math.min(14, w * .4)} m0 -${Math.min(14, w * .4)} l-${w * .4} ${Math.min(14, w * .4)}" stroke="#fff" stroke-width="2.5"/>` : ""}`; }).join("");
    return { bild: szene(`<rect width="320" height="140" fill="#e4efe9"/>${schild(12, 12, "Qualitätskontrolle", 150)}<rect x="12" y="102" width="296" height="12" rx="6" fill="#5b6670"/><circle cx="24" cy="108" r="9" fill="#8a949c" stroke="${ink}" stroke-width="2"/><circle cx="296" cy="108" r="9" fill="#8a949c" stroke="${ink}" stroke-width="2"/>${teile}<text x="160" y="134" text-anchor="middle" font-size="12" fill="${ink}">${n > 12 ? `12 von ${n} Teilen, ` : ""}rot = fehlerhaft</text>`),
      satz: `Jedes Teil ist mit ${pct(p, 0)} fehlerhaft, unabhängig von den anderen. Von ${n} Teilen sind im Mittel ${fmt(n * p, 1)} fehlerhaft, aber jede Kiste ist anders.`,
      grenze: "Das Modell passt nur, wenn die Teile unabhängig sind und die Fehlerquote gleich bleibt." };
  },
  steuer() {
    return [{ seg: [["genau", "genau k"], ["hoechstens", "höchstens k"], ["mindestens", "mindestens k"]], wert: z4.modus, set: v => z4.modus = v },
      { regler: "n", label: "Versuche n", min: 1, max: 100, step: 1, wert: z4.n, farbe: "var(--tinte)", text: z4.n, set: v => { z4.n = v; z4.k = Math.min(z4.k, v); } },
      { regler: "p", label: "Treffer p", min: .05, max: .95, step: .05, wert: z4.p, farbe: "var(--mint)", text: fmt(z4.p, 2), set: v => z4.p = v },
      { regler: "k", label: "Stelle k", min: 0, max: z4.n, step: 1, wert: z4.k, farbe: "var(--a)", text: z4.k, set: v => z4.k = v }];
  }
};

MW.bereich("zufall", {
  name: "Zufall", kl: "Kl. 5–13", lead: "Wirf, ziehe und zähle. Das Modell zeigt, was der Zufall auf lange Sicht tut – und was nicht.",
  ansichten: [vZufall, vBaum, vTafel, vBino],
  karten: [
    ["Nach fünfmal Kopf muss Zahl kommen.", "<b>Nein.</b> Die Münze hat kein Gedächtnis. Nach drei Kopf in Folge kommt in etwa der Hälfte der Fälle wieder Kopf (im Modell: Wert „nach 3× Kopf wieder Kopf“).", () => { neu("muenze"); wuerfeln(5000, true); return "zufall"; }],
    ["Je mehr Würfe, desto kleiner der Abstand zwischen Anzahl und Erwartung.", "<b>Nur beim Anteil.</b> Der Anteil rückt an 50 % heran, der Abstand der Anzahlen kann wachsen. Vergleiche nach 100 und nach 1000 Würfen.", () => { neu("muenze"); wuerfeln(1000, true); return "zufall"; }],
    ["Bei sechs Würfen kommt bestimmt eine 6.", "<b>Nein.</b> Mindestens eine 6 kommt nur mit 1 − (5/6)⁶ ≈ 66,5 %. Probiere mehrmals „Neu“ und sechsmal „1×“.", () => { neu("wuerfel"); wuerfeln(6, true); return "zufall"; }],
    ["Beim zweiten Zug ist die Wahrscheinlichkeit dieselbe wie beim ersten.", "<b>Nur mit Zurücklegen.</b> Ohne Zurücklegen fehlt eine Kugel: Die zweite Stufe zeigt andere Brüche.", () => { Object.assign(z2, { r: 3, b: 5, mit: false, sel: null }); return "baum"; }],
    ["Entlang eines Pfads werden die Wahrscheinlichkeiten addiert.", "<b>Nein, multipliziert.</b> RR = 3/8 · 3/8. Addiert wird erst, wenn mehrere Pfade zum Ereignis gehören.", () => { Object.assign(z2, { r: 3, b: 5, mit: true, sel: "RR" }); return "baum"; }],
    ["Für zwei verschiedene Farben genügt der Pfad Rot–Blau.", "<b>Nein.</b> Blau–Rot gehört auch dazu. Beide Pfade werden addiert.", () => { Object.assign(z2, { r: 3, b: 5, mit: true, sel: "ver" }); return "baum"; }],
    ["Ein Test mit 99 % Sicherheit heißt: Positiv bedeutet zu 99 % krank.", "<b>Nein.</b> Bei 1 % Kranken sind die meisten Positiven gesund. Hier ist nur etwa jede sechste positive Person krank.", () => { Object.assign(z3, { prev: 1, sens: 99, spez: 95 }); return "tafel"; }],
    ["„Positiv, wenn krank“ ist dasselbe wie „krank, wenn positiv“.", "<b>Nein.</b> Das erste ist die Trefferquote des Tests (99 %), das zweite hängt stark davon ab, wie viele krank sind. Verändere „Kranke“.", () => { Object.assign(z3, { prev: 10, sens: 99, spez: 95 }); return "tafel"; }],
    ["Bei 100 Münzwürfen kommt genau 50-mal Kopf.", "<b>Nein.</b> 50 ist der häufigste Wert, kommt aber nur mit knapp 8 % vor.", () => { Object.assign(z4, { n: 100, p: .5, k: 50, modus: "genau" }); return "bino"; }],
    ["Bei p = 0,1 und 10 Versuchen tritt das Ereignis bestimmt einmal ein.", "<b>Nein.</b> Mindestens einmal: 1 − 0,9¹⁰ ≈ 65 %. In jedem dritten Fall tritt es gar nicht ein.", () => { Object.assign(z4, { n: 10, p: .1, k: 1, modus: "mindestens" }); return "bino"; }]
  ]
});
}
