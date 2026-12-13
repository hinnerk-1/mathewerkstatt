"use strict";
/* Bereich Geometrie (Klasse 5–10) */
{
const { F, fmt, clamp, T, L, C, R, P, szene, schild, griff } = MW;
let lay = {}, fest = null; // Lage aus dem letzten Zeichnen; beim Ziehen eingefroren
const lage = () => fest || lay;
const zieh2 = { start() { fest = { ...lay }; }, ende() { fest = null; } };
const TOP = 72, RAD = Math.PI / 180, WX = 12, WY = 8;

const tri = { P: [[2, 1.5], [9, 1.5], [4, 6.5]], hoehen: false, quadrate: false };
const vi = { a: 4, b: 3, phi: 70, rot: 0 };
const ms = { k: 2 };
const um = { U: 20, a: 3 };

const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dot = (p, q) => p[0] * q[0] + p[1] * q[1], len = p => Math.hypot(p[0], p[1]);
const nah = (x, y) => Math.abs(x - y) < 1e-6;

/* ---------- 1. Dreieck ---------- */
function triDaten() {
  const [A, B, Cc] = tri.P, a = len(sub(B, Cc)), b = len(sub(Cc, A)), c = len(sub(A, B));
  const ang = (P0, Q, Rr) => Math.acos(clamp(dot(sub(Q, P0), sub(Rr, P0)) / (len(sub(Q, P0)) * len(sub(Rr, P0)) || 1), -1, 1)) / RAD;
  const al = ang(A, B, Cc), be = ang(B, Cc, A), ga = 180 - al - be, max = Math.max(al, be, ga);
  const art = Math.abs(max - 90) < 1e-6 ? "rechtwinklig" : max > 90 ? "stumpfwinklig" : "spitzwinklig";
  const gs = nah(a, b) && nah(b, c) ? "gleichseitig" : nah(a, b) || nah(b, c) || nah(a, c) ? "gleichschenklig" : "";
  const sq = [["a", a * a], ["b", b * b], ["c", c * c]].sort((x, y) => x[1] - y[1]);
  return { a, b, c, al, be, ga, art, gs, sq, rechts: art === "rechtwinklig" };
}
// Quadrat außen an der Seite P→Q (weg von der dritten Ecke O)
function aussenQuadrat(Pp, Q, O) {
  const d = sub(Q, Pp); let n = [-d[1], d[0]]; const m = [(Pp[0] + Q[0]) / 2, (Pp[1] + Q[1]) / 2];
  if (dot(n, sub(O, m)) > 0) n = [-n[0], -n[1]];
  return [Pp, Q, [Q[0] + n[0], Q[1] + n[1]], [Pp[0] + n[0], Pp[1] + n[1]]];
}
let geo = null, zieh = -1, wahlEcke = 0;
const vDreieck = {
  id: "dreieck", name: "Dreieck", kl: "Kl. 5–8",
  etikett() { const D = triDaten(); return `<span class="zahl">${D.art}${D.gs ? ", " + D.gs : ""}</span> · ziehe die Ecken`; },
  erklaer() {
    const D = triDaten(), s = D.sq;
    let t = `<b>Die drei Ecken ergeben zusammen immer 180°:</b> Rechts liegen sie aneinander und füllen genau einen Halbkreis.`;
    if (tri.hoehen) t += D.art === "stumpfwinklig" ? " Im stumpfwinkligen Dreieck liegen zwei Höhen außerhalb (rot): Man verlängert die Seite und fällt das Lot darauf." : D.rechts ? " Im rechtwinkligen Dreieck liegen zwei Höhen auf den beiden Katheten; nur die dritte Höhe verläuft im Innern." : " Alle drei Höhen liegen hier innerhalb.";
    if (tri.quadrate) t += D.rechts ? ` <b>Rechtwinklig:</b> Die zwei kleinen Quadrate (${fmt(s[0][1], 1)} + ${fmt(s[1][1], 1)}) sind zusammen so groß wie das große (${fmt(s[2][1], 1)}).` : ` Die zwei kleinen Quadrate (${fmt(s[0][1], 1)} + ${fmt(s[1][1], 1)} = ${fmt(s[0][1] + s[1][1], 1)}) sind ${s[0][1] + s[1][1] > s[2][1] ? "größer" : "kleiner"} als das große (${fmt(s[2][1], 1)}): Nur im rechtwinkligen Dreieck passt es genau.`;
    return t;
  },
  svg(W, H) {
    const D = triDaten(), breit = W >= 640, [A, B, Cc] = tri.P;
    const fx = 24, fy = TOP + 8, fw = breit ? W * .64 - 32 : W - 48, fh = breit ? H - fy - 20 : (H - fy) * .66 - 16;
    if (zieh < 0 || !geo) {
      let bx0 = 0, bx1 = WX, by0 = 0, by1 = WY;
      if (tri.quadrate) tri.P.forEach((Pp, i) => aussenQuadrat(Pp, tri.P[(i + 1) % 3], tri.P[(i + 2) % 3]).forEach(q => { bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }));
      if (tri.hoehen) [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([i, j, k]) => { const Q = tri.P[j], qr = sub(tri.P[k], Q), t = dot(sub(tri.P[i], Q), qr) / dot(qr, qr), x = Q[0] + t * qr[0], y = Q[1] + t * qr[1]; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); });
      const u = Math.min(fw / (bx1 - bx0), fh / (by1 - by0));
      geo = { u, ox: fx + (fw - (bx1 - bx0) * u) / 2 - bx0 * u, oy: fy + (fh + (by1 - by0) * u) / 2 + by0 * u };
    }
    const { u, ox, oy } = geo, X = p => ox + p[0] * u, Y = p => oy - p[1] * u;
    let s = "";
    for (let i = 0; i <= WX; i++) s += L(ox + i * u, oy, ox + i * u, oy - WY * u, F.linie, 1);
    for (let j = 0; j <= WY; j++) s += L(ox, oy - j * u, ox + WX * u, oy - j * u, F.linie, 1);
    const farben = [F.a, F.sky, F.mint], gr = ["α", "β", "γ"], wink = [D.al, D.be, D.ga];
    if (tri.quadrate) {
      const namen = ["c", "a", "b"]; // Seite AB = c, BC = a, CA = b
      tri.P.forEach((Pp, i) => {
        const q = aussenQuadrat(Pp, tri.P[(i + 1) % 3], tri.P[(i + 2) % 3]), fl = len(sub(q[1], q[0])) ** 2, gross = namen[i] === D.sq[2][0];
        const m = q.reduce((acc, p) => [acc[0] + p[0] / 4, acc[1] + p[1] / 4], [0, 0]);
        s += `<path d="${P(q.map(p => [X(p), Y(p)]))}" fill="${gross ? F.gold : F.kreide}" opacity="${gross ? .22 : .1}" stroke="${gross ? F.gold : F.leise}" stroke-width="2"/>`;
        s += T(X(m), Y(m) + 6, `${namen[i]}² = ${fmt(fl, 1)}`, { s: 15, a: "middle", f: gross ? F.gold : F.kreide, w: 700, k: "h" });
      });
    }
    s += `<path d="${P(tri.P.map(p => [X(p), Y(p)]))}" fill="${F.gold}" fill-opacity=".14" stroke="${F.kreide}" stroke-width="3" stroke-linejoin="round"/>`;
    if (tri.hoehen) [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([i, j, k]) => {
      const Pp = tri.P[i], Q = tri.P[j], Rr = tri.P[k], qr = sub(Rr, Q), t = dot(sub(Pp, Q), qr) / dot(qr, qr), Fp = [Q[0] + t * qr[0], Q[1] + t * qr[1]], aus = t < -1e-9 || t > 1 + 1e-9, f = aus ? F.falsch : F.mint;
      if (aus) s += L(X(t < 0 ? Q : Rr), Y(t < 0 ? Q : Rr), X(Fp), Y(Fp), F.leise, 2, 'stroke-dasharray="2 6"');
      s += L(X(Pp), Y(Pp), X(Fp), Y(Fp), f, 2.5, 'stroke-dasharray="8 6"');
      const e1 = sub(Pp, Fp), l1 = len(e1) || 1, u1 = [e1[0] / l1, e1[1] / l1], l2 = len(qr), u2 = [qr[0] / l2, qr[1] / l2], m = Math.min(.45, l1 / 2);
      s += `<path d="M${X([Fp[0] + u1[0] * m, Fp[1] + u1[1] * m])} ${Y([Fp[0] + u1[0] * m, Fp[1] + u1[1] * m])} L${X([Fp[0] + (u1[0] + u2[0]) * m, Fp[1] + (u1[1] + u2[1]) * m])} ${Y([Fp[0] + (u1[0] + u2[0]) * m, Fp[1] + (u1[1] + u2[1]) * m])} L${X([Fp[0] + u2[0] * m, Fp[1] + u2[1] * m])} ${Y([Fp[0] + u2[0] * m, Fp[1] + u2[1] * m])}" fill="none" stroke="${f}" stroke-width="2"/>`;
    });
    const sw = tri.P.reduce((a, p) => [a[0] + p[0] / 3, a[1] + p[1] / 3], [0, 0]);
    [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([i, j, k], n) => {
      const Pp = tri.P[i], d1 = sub(tri.P[j], Pp), d2 = sub(tri.P[k], Pp), a1 = Math.atan2(-d1[1], d1[0]); let da = Math.atan2(-d2[1], d2[0]) - a1;
      while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const r = clamp(u * 1.1, 18, 38), x = X(Pp), y = Y(Pp), e = a1 + da;
      if (Math.abs(wink[n] - 90) < 1e-6) { const q = r * .55, c1 = [Math.cos(a1), Math.sin(a1)], c2 = [Math.cos(e), Math.sin(e)]; s += `<path d="M${x + c1[0] * q} ${y + c1[1] * q} L${x + (c1[0] + c2[0]) * q} ${y + (c1[1] + c2[1]) * q} L${x + c2[0] * q} ${y + c2[1] * q}" fill="none" stroke="${farben[n]}" stroke-width="2.5"/>`; }
      else s += `<path d="M${x} ${y} L${x + Math.cos(a1) * r} ${y + Math.sin(a1) * r} A${r} ${r} 0 0 ${da > 0 ? 1 : 0} ${x + Math.cos(e) * r} ${y + Math.sin(e) * r} Z" fill="${farben[n]}" fill-opacity=".35" stroke="${farben[n]}" stroke-width="2"/>`;
      const am = a1 + da / 2; s += T(x + Math.cos(am) * (r + 20), y + Math.sin(am) * (r + 20) + 5, `${gr[n]} ${fmt(wink[n], 1)}°`, { s: 14, a: "middle", f: farben[n], w: 700, k: "h" });
    });
    tri.P.forEach((Pp, i) => {
      const x = X(Pp), y = Y(Pp), d = sub(Pp, sw), l = len(d) || 1;
      s += `<g data-ecke="${i}">${C(x, y, 22, "rgba(0,0,0,0)")}${C(x, y, zieh === i ? 12 : 10, zieh === i ? F.gold : F.kreide, `stroke="${F.tafel}" stroke-width="3"`)}</g>`;
      s += T(x + d[0] / l * 26, y - d[1] / l * 26 + 6, "ABC"[i], { s: 18, a: "middle", f: F.kreide, w: 700, k: "h" });
    });
    // Halbkreis: die drei Winkel aneinander
    const ax = breit ? W * .64 + 8 : 24, aw = breit ? W - ax - 24 : W - 48, ay = breit ? TOP : fy + fh + 16, ah = breit ? H - TOP - 20 : H - ay - 8;
    const rr = clamp(Math.min(aw / 2 - 12, ah - 64), 30, 150), cx = ax + aw / 2, cy = Math.min(H - 40, ay + Math.max(rr + 28, ah / 2 + rr / 2 - 8));
    let a0 = Math.PI;
    s += T(cx, cy - rr - 18, "die drei Ecken aneinander", { s: 13, a: "middle", f: F.leise });
    wink.forEach((v, i) => {
      const a1 = a0 + v * RAD, big = v > 180 ? 1 : 0;
      s += `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * rr} ${cy + Math.sin(a0) * rr} A${rr} ${rr} 0 ${big} 1 ${cx + Math.cos(a1) * rr} ${cy + Math.sin(a1) * rr} Z" fill="${farben[i]}" fill-opacity=".8" stroke="${F.tafel}" stroke-width="2"/>`;
      const am = (a0 + a1) / 2; if (v > 12) s += T(cx + Math.cos(am) * rr * .62, cy + Math.sin(am) * rr * .62 + 5, gr[i], { s: 16, a: "middle", f: F.tafel, w: 700 });
      a0 = a1;
    });
    s += L(cx - rr - 14, cy, cx + rr + 14, cy, F.kreide, 3) + T(cx, cy + 30, `${fmt(D.al, 1)}° + ${fmt(D.be, 1)}° + ${fmt(D.ga, 1)}° = 180°`, { s: rr < 70 ? 13 : 15, a: "middle", f: F.kreide, w: 600, k: "z" });
    return s;
  },
  tipp: "Ecken ziehen",
  ziehen: {
    down(px, py, el) { const e = el && el.closest("[data-ecke]"); let best = e ? +e.dataset.ecke : -1; if (best < 0 && geo) { let bd = 30; tri.P.forEach((Pp, i) => { const d = Math.hypot(px - (geo.ox + Pp[0] * geo.u), py - (geo.oy - Pp[1] * geo.u)); if (d < bd) { bd = d; best = i; } }); } if (best >= 0) { zieh = wahlEcke = best; return true; } return false; },
    move(px, py) { if (zieh < 0) return false; setze(zieh, Math.round((px - geo.ox) / geo.u * 2) / 2, Math.round((geo.oy - py) / geo.u * 2) / 2); return true; },
    up() { zieh = -1; },
    taste(k) { const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[k], n = { a: 0, b: 1, c: 2 }[k.toLowerCase()]; if (n != null) { wahlEcke = n; return true; } if (!d) return false; const Pp = tri.P[wahlEcke]; setze(wahlEcke, Pp[0] + d[0], Pp[1] + d[1]); return true; }
  },
  werte() { const D = triDaten(); return [["a", "α", fmt(D.al, 1) + "°"], ["s", "β", fmt(D.be, 1) + "°"], ["m", "γ", fmt(D.ga, 1) + "°"], ["g", "α + β + γ", fmt(D.al + D.be + D.ga, 0) + "°"]]; },
  szene() {
    const D = triDaten(), [A, B, Cc] = tri.P, ang = Math.atan2(B[1] - A[1], B[0] - A[0]), rot = p => { const x = p[0] - A[0], y = p[1] - A[1]; return [x * Math.cos(-ang) - y * Math.sin(-ang), x * Math.sin(-ang) + y * Math.cos(-ang)]; };
    let q = [A, B, Cc].map(rot); if (q[2][1] < 0) q = q.map(p => [p[0], -p[1]]);
    const xs = q.map(p => p[0]), mn = Math.min(...xs), mx = Math.max(...xs), hmax = Math.max(...q.map(p => p[1])), k = Math.min(200 / (mx - mn), 64 / hmax), bx = 160 - (mx - mn) * k / 2 - mn * k, by = 76;
    const pts = q.map(p => [bx + p[0] * k, by - p[1] * k]), hl = Math.max(bx, pts[0][0] + 8), hr = Math.min(pts[1][0] - 8, bx + (mx - mn) * k);
    const ink = "#1f2a2c";
    return { bild: szene(`<rect width="320" height="140" fill="#e3e8f4"/><rect y="118" width="320" height="22" fill="#9bb86a"/><rect x="${pts[0][0] + 10}" y="76" width="${Math.max(30, pts[1][0] - pts[0][0] - 20)}" height="42" fill="#f2d9b0" stroke="${ink}" stroke-width="2.5"/><rect x="${(pts[0][0] + pts[1][0]) / 2 - 10}" y="92" width="20" height="26" fill="#8fb4de" stroke="${ink}" stroke-width="2"/><path d="${P(pts)}" fill="#c4553b" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>${schild(12, 10, "Dachstuhl", 92)}`),
      satz: `Ein Dachstuhl in der Form deines Dreiecks: ${D.art}${D.gs ? " und " + D.gs : ""}. Egal wie steil das Dach ist, die drei Winkel ergeben 180°.` };
  },
  steuer() {
    return [{ knoepfe: [["Höhen zeigen", () => { tri.hoehen = !tri.hoehen; geo = null; }, tri.hoehen], ["Quadrate an den Seiten", () => { tri.quadrate = !tri.quadrate; geo = null; }, tri.quadrate]], n: 2 },
      { knoepfe: [["Rechter Winkel", () => { tri.P = [[3, 1.5], [9, 1.5], [3, 6]]; geo = null; }], ["Stumpfer Winkel", () => { tri.P = [[2, 1.5], [7, 1.5], [10, 4.5]]; geo = null; }], ["Gleiche Schenkel", () => { tri.P = [[2, 1.5], [10, 1.5], [6, 6.5]]; geo = null; }]], n: 3 }];
  }
};
function setze(i, x, y) {
  x = clamp(x, 0, WX); y = clamp(y, 0, WY);
  const neu = tri.P.map(p => p.slice()); neu[i] = [x, y];
  const f = Math.abs((neu[1][0] - neu[0][0]) * (neu[2][1] - neu[0][1]) - (neu[2][0] - neu[0][0]) * (neu[1][1] - neu[0][1]));
  if (f > 1e-9) tri.P = neu;
}

/* ---------- 2. Vierecke ---------- */
function viDaten() {
  const { a, b, phi } = vi, r = phi * RAD, rechts = phi === 90, raute = a === b, quad = rechts && raute;
  const namen = ["Viereck", "Trapez", "Parallelogramm"]; if (raute) namen.push("Raute", "Drachen"); if (rechts) namen.push("Rechteck"); if (quad) namen.push("Quadrat");
  return { rechts, raute, quad, namen, U: 2 * (a + b), A: a * b * Math.sin(r), spezial: quad ? "Quadrat" : rechts ? "Rechteck" : raute ? "Raute" : "Parallelogramm" };
}
function viPunkte() { const r = vi.phi * RAD, th = vi.rot * RAD, pts = [[0, 0], [vi.a, 0], [vi.a + vi.b * Math.cos(r), vi.b * Math.sin(r)], [vi.b * Math.cos(r), vi.b * Math.sin(r)]], m = pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); return pts.map(p => { const x = p[0] - m[0], y = p[1] - m[1]; return [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]; }); }
const vViereck = {
  id: "viereck", name: "Vierecke", kl: "Kl. 5–9",
  etikett() { const D = viDaten(); return `<span class="zahl">${D.spezial}</span> · ${D.namen.length} Namen`; },
  erklaer() {
    const D = viDaten();
    if (D.quad) return `<b>Ein Quadrat ist auch ein Rechteck,</b> eine Raute, ein Parallelogramm, ein Drachen und ein Trapez: Es erfüllt alle Bedingungen. ${vi.rot ? `Auch um ${vi.rot}° gedreht bleibt es ein Quadrat – Seiten und Winkel ändern sich nicht.` : "Drehe es: Der Name bleibt."}`;
    if (D.rechts) return "<b>Ein Rechteck hat vier rechte Winkel.</b> Mache beide Seiten gleich lang, dann leuchtet auch „Quadrat“.";
    if (D.raute) return "<b>Eine Raute hat vier gleich lange Seiten.</b> Stelle den Winkel auf 90°, dann wird sie zum Quadrat.";
    return "<b>Ein Parallelogramm hat zwei Paare paralleler Seiten.</b> Mache a = b oder φ = 90°: Dann kommen Namen dazu, keiner fällt weg.";
  },
  svg(W, H) {
    const D = viDaten(), breit = W >= 640, set = new Set(D.namen);
    const fx = 24, fy = TOP + 8, fw = breit ? W * .5 - 32 : W - 48, fh = breit ? H - fy - 24 : (H - fy) * .34 - 8;
    const r0 = vi.phi * RAD, th = vi.rot * RAD, roh = [[0, 0], [vi.a, 0], [vi.a + vi.b * Math.cos(r0), vi.b * Math.sin(r0)], [vi.b * Math.cos(r0), vi.b * Math.sin(r0)]];
    const m = fest ? fest.m : roh.reduce((q, p) => [q[0] + p[0] / 4, q[1] + p[1] / 4], [0, 0]);
    const Pk = roh.map(p => { const x = p[0] - m[0], y = p[1] - m[1]; return [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]; });
    const Rm = Math.max(...Pk.map(p => Math.hypot(p[0], p[1]))) || 1, u = fest ? fest.u : Math.min(fw, fh) / 2 / Rm * .86, cx = fx + fw / 2, cy = fy + fh / 2, X = p => cx + p[0] * u, Y = p => cy - p[1] * u;
    lay = { m, u, cx, cy, th };
    let s = "";
    for (let i = -14; i <= 14; i++) { s += L(cx + i * u, fy, cx + i * u, fy + fh, F.linie, 1, `opacity="${Math.abs(i * u) < fw / 2 ? 1 : 0}"`); }
    for (let j = -10; j <= 10; j++) { if (Math.abs(j * u) < fh / 2) s += L(fx, cy + j * u, fx + fw, cy + j * u, F.linie, 1); }
    s += `<path d="${P(Pk.map(p => [X(p), Y(p)]))}" fill="${D.quad ? F.mint : F.gold}" fill-opacity=".22" stroke="${F.kreide}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const strich = (p, q, n) => { const mx = (X(p) + X(q)) / 2, my = (Y(p) + Y(q)) / 2, dx = X(q) - X(p), dy = Y(q) - Y(p), l = Math.hypot(dx, dy) || 1; let t = ""; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 6; t += L(mx + dx / l * o - dy / l * 7, my + dy / l * o + dx / l * 7, mx + dx / l * o + dy / l * 7, my + dy / l * o - dx / l * 7, F.a, 2.5); } return t; };
    s += strich(Pk[0], Pk[1], 1) + strich(Pk[3], Pk[2], 1) + strich(Pk[1], Pk[2], D.raute ? 1 : 2) + strich(Pk[0], Pk[3], D.raute ? 1 : 2);
    Pk.forEach((p, i) => {
      const prev = Pk[(i + 3) % 4], next = Pk[(i + 1) % 4], d1 = [X(next) - X(p), Y(next) - Y(p)], d2 = [X(prev) - X(p), Y(prev) - Y(p)], l1 = Math.hypot(...d1), l2 = Math.hypot(...d2);
      if (D.rechts) { const q = 14; s += `<path d="M${X(p) + d1[0] / l1 * q} ${Y(p) + d1[1] / l1 * q} l${d2[0] / l2 * q} ${d2[1] / l2 * q} l${-d1[0] / l1 * q} ${-d1[1] / l1 * q}" fill="none" stroke="${F.mint}" stroke-width="2"/>`; }
      const ox = X(p) - cx, oy = Y(p) - cy, ol = Math.hypot(ox, oy) || 1; s += C(X(p), Y(p), 5, F.kreide) + T(X(p) + ox / ol * 20, Y(p) + oy / ol * 20 + 6, "ABCD"[i], { s: 16, a: "middle", f: F.kreide, w: 700, k: "h" });
    });
    s += griff(X(Pk[1]), Y(Pk[1]), "B", F.a, 9) + griff(X(Pk[3]), Y(Pk[3]), "D", F.mint, 9);
    // Haus der Vierecke
    const hx = breit ? W * .5 + 8 : 24, hw = breit ? W - hx - 24 : W - 48, hy = breit ? TOP + 12 : fy + fh + 16, hh = breit ? H - hy - 24 : H - hy - 12;
    const yr = [0, 1, 2, 3, 4].map(i => hy + hh * (.1 + i * .2)), mid = hx + hw / 2, dx = Math.min(hw * .3, 150), bw = clamp(hw * .26, 80, 128), bh = clamp(hh * .12, 26, 36);
    const pos = { Viereck: [mid, yr[0]], Trapez: [mid - dx * .7, yr[1]], Drachen: [mid + dx * .9, yr[1]], Parallelogramm: [mid - dx * .7, yr[2]], Rechteck: [mid - dx * 1.1, yr[3]], Raute: [mid + dx * .3, yr[3]], Quadrat: [mid - dx * .4, yr[4]] };
    [["Viereck", "Trapez"], ["Viereck", "Drachen"], ["Trapez", "Parallelogramm"], ["Parallelogramm", "Rechteck"], ["Parallelogramm", "Raute"], ["Drachen", "Raute"], ["Rechteck", "Quadrat"], ["Raute", "Quadrat"]].forEach(([p, q]) => {
      const an = set.has(p) && set.has(q); s += L(pos[p][0], pos[p][1] + bh / 2, pos[q][0], pos[q][1] - bh / 2, an ? F.gold : F.schwach, an ? 2.5 : 1.5);
    });
    Object.entries(pos).forEach(([n, [x, y]]) => { const an = set.has(n), fs = bh < 30 ? 13 : 14, w = Math.max(bw, n.length * fs * .56 + 22); s += R(x - w / 2, y - bh / 2, w, bh, an ? F.gold : "rgba(243,239,230,.06)", `rx="${bh / 2}" stroke="${an ? F.gold : F.schwach}" stroke-width="1.5"`) + T(x, y + 5, n, { s: fs, a: "middle", f: an ? F.tafel : F.leise, w: an ? 700 : 500 }); });
    if (breit) s += T(mid, hy - 2, "Haus der Vierecke", { s: 13, a: "middle", f: F.leise });
    return s;
  },
  tipp: "B und D ziehen",
  griff(name, x, y, phase) {
    if (phase === "start") return zieh2.start(); if (phase === "ende") return zieh2.ende();
    const L0 = lage(), lx = (x - L0.cx) / L0.u, ly = (L0.cy - y) / L0.u, qx = lx * Math.cos(-L0.th) - ly * Math.sin(-L0.th) + L0.m[0], qy = lx * Math.sin(-L0.th) + ly * Math.cos(-L0.th) + L0.m[1];
    if (name === "B") vi.a = clamp(Math.round(qx * 2) / 2, 1, 6);
    else { vi.b = clamp(Math.round(Math.hypot(qx, qy) * 2) / 2, 1, 6); vi.phi = clamp(Math.round(Math.atan2(qy, qx) / RAD / 5) * 5, 30, 150); }
  },
  werte() { const D = viDaten(); return [["g", "Name", D.spezial], ["", "Umfang", fmt(D.U, 1)], ["", "Fläche", fmt(D.A, 2)], ["m", "Winkel", `${vi.phi}° und ${180 - vi.phi}°`]]; },
  szene() {
    const D = viDaten(), r = vi.phi * RAD, th = vi.rot * RAD, k = 10, v1 = [vi.a * k, 0], v2 = [vi.b * k * Math.cos(r), vi.b * k * Math.sin(r)], ro = p => [p[0] * Math.cos(th) - p[1] * Math.sin(th), -(p[0] * Math.sin(th) + p[1] * Math.cos(th))];
    const e1 = ro(v1), e2 = ro(v2); let t = "";
    for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
      const o = [160 + i * e1[0] + j * e2[0], 70 + i * e1[1] + j * e2[1]]; if (o[0] < -60 || o[0] > 380 || o[1] < -60 || o[1] > 200) continue;
      const q = [o, [o[0] + e1[0], o[1] + e1[1]], [o[0] + e1[0] + e2[0], o[1] + e1[1] + e2[1]], [o[0] + e2[0], o[1] + e2[1]]];
      t += `<path d="${P(q)}" fill="${(i + j) % 2 ? "#e9d9b4" : (D.quad ? "#7fc7b3" : "#c9b48a")}" stroke="#6b5a3e" stroke-width="1.5"/>`;
    }
    return { bild: szene(`<defs><clipPath id="fl"><rect width="320" height="140"/></clipPath></defs><g clip-path="url(#fl)">${t}</g>${schild(12, 10, "Fliesenboden", 108)}`),
      satz: `Fliesen in Form deines Vierecks (${D.spezial}). Gleiche Parallelogramme füllen den Boden lückenlos – auch gedreht.`, grenze: "Das Trapez gilt hier mit „mindestens einem Paar paralleler Seiten“. Manche Schulbücher verlangen genau eins." };
  },
  steuer() {
    return [{ regler: "a", label: "Seite a", min: 1, max: 6, step: .5, wert: vi.a, farbe: "var(--a)", text: fmt(vi.a, 1), set: v => vi.a = v },
      { regler: "b", label: "Seite b", min: 1, max: 6, step: .5, wert: vi.b, farbe: "var(--a)", text: fmt(vi.b, 1), set: v => vi.b = v },
      { regler: "phi", label: "Winkel φ", min: 30, max: 150, step: 5, wert: vi.phi, farbe: "var(--mint)", text: vi.phi + "°", set: v => vi.phi = v },
      { regler: "rot", label: "Drehung", min: 0, max: 90, step: 5, wert: vi.rot, farbe: "var(--tinte)", text: vi.rot + "°", set: v => vi.rot = v }];
  }
};

/* ---------- 3. Maßstab ---------- */
const vMass = {
  id: "mass", name: "Maßstab", kl: "Kl. 7–10",
  etikett: () => `Streckfaktor <span class="zahl">k = ${fmt(ms.k, 1)}</span>`,
  erklaer() {
    const k = ms.k, kopf = `<b>Jede Länge ×${fmt(k, 1)}, die Fläche ×${fmt(k * k, 2)}, das Volumen ×${fmt(k ** 3, 3)}.</b> Die Fläche hat zwei Längen, der Würfel drei: Darum `;
    if (k === 1) return kopf + "bleibt alles, wie es ist: ein Originalquadrat und ein Originalwürfel.";
    if (k < 1) return kopf + `deckt das verkleinerte Quadrat nur ${fmt(k * k, 2)} eines Originalquadrats ab und der verkleinerte Würfel nur ${fmt(k ** 3, 3)} eines Originalwürfels.`;
    return kopf + `passen ${fmt(k * k, 2)} Originalquadrate in das vergrößerte Quadrat und ${fmt(k ** 3, 3)} Originalwürfel in den vergrößerten Würfel.`;
  },
  svg(W, H) {
    const k = ms.k, breit = W >= 640, rw = breit ? (W - 72) / 2 : W - 48, rh = breit ? H - TOP - 90 : (H - TOP - 110) / 2;
    const u = fest ? fest.u : Math.min(rw / (1.8 + k), rh / (k + .1), rw / (2.35 + k * 1.45), rh / (k * 1.3 + .1));
    const hq = k * u, hc = k * u * 1.3;
    const yq = breit ? TOP + 50 + (rh + Math.max(hq, hc)) / 2 : TOP + 40 + (rh + hq) / 2, yc = breit ? yq : yq + 56 + hc + (rh - hc) / 2;
    const xq = fest ? fest.xq : 24 + (rw - u * (1.8 + k)) / 2, xc = breit ? 48 + rw + (rw - u * (2.35 + k * 1.45)) / 2 : 24 + (rw - u * (2.35 + k * 1.45)) / 2;
    const raster = (x0, y0, a, dx, dy, n) => { let t = ""; for (let i = 1; i < n - 1e-9; i++) t += L(x0 + i * dx[0], y0 + i * dx[1], x0 + i * dx[0] + dy[0] * a, y0 + i * dx[1] + dy[1] * a, F.kreide, 1, 'opacity=".5" stroke-dasharray="4 4"'); return t; };
    const quad = (x, y, side, f, r) => { const a = side * u; let t = R(x, y - a, a, a, f, `fill-opacity=".3" stroke="${F.kreide}" stroke-width="2.5"`); if (r) t += raster(x, y - a, side, [u, 0], [0, u], side) + raster(x, y - a, side, [0, u], [u, 0], side); return t; };
    const wuerfel = (x, y, side, f, r) => {
      const a = side * u, d = a * .45, e = a * .3, du = u * .45, eu = u * .3;
      let t = R(x, y - a, a, a, f, `fill-opacity=".32" stroke="${F.kreide}" stroke-width="2.2"`) + `<path d="M${x} ${y - a} l${d} ${-e} h${a} l${-d} ${e} z" fill="${f}" fill-opacity=".5" stroke="${F.kreide}" stroke-width="2.2"/><path d="M${x + a} ${y - a} l${d} ${-e} v${a} l${-d} ${e} z" fill="${f}" fill-opacity=".18" stroke="${F.kreide}" stroke-width="2.2"/>`;
      if (r) t += raster(x, y - a, side, [u, 0], [0, u], side) + raster(x, y - a, side, [0, u], [u, 0], side) + raster(x, y - a, side, [u, 0], [du, -eu], side) + raster(x, y - a, side, [du, -eu], [u, 0], side) + raster(x + a, y - a, side, [du, -eu], [0, u], side) + raster(x + a, y, side, [0, -u], [du, -eu], side);
      return t;
    };
    let s = quad(xq, yq, 1, F.gold) + T(xq + u / 2, yq + 22, "Original", { s: 13, a: "middle", f: F.leise }) + quad(xq + u * 1.8, yq, k, F.a, true);
    s += T(xq + u * 1.8 + hq / 2, yq - hq - 12, `Fläche ×${fmt(k * k, 2)}`, { s: 17, a: "middle", f: F.a, w: 700, k: "h" }) + griff(xq + u * 1.8 + hq, yq - hq, "k", F.a, 9);
    lay = { u, xq };
    s += wuerfel(xc, yc, 1, F.gold) + wuerfel(xc + u * 2.35 - u * .45, yc, k, F.mint, true);
    s += T(xc + u * 1.9 + hq * .72, yc - hc - 12, `Volumen ×${fmt(k ** 3, 3)}`, { s: 17, a: "middle", f: F.mint, w: 700, k: "h" });
    return s;
  },
  tipp: "Ecke ziehen",
  griff(name, x, y, phase) { if (phase === "start") return zieh2.start(); if (phase === "ende") return zieh2.ende(); const L0 = lage(); ms.k = clamp(Math.round((x - L0.xq - L0.u * 1.8) / L0.u * 2) / 2, .5, 4); },
  werte() { const k = ms.k; return [["", "Länge", `×${fmt(k, 1)}`], ["a", "Fläche", `×${fmt(k * k, 2)}`], ["m", "Volumen", `×${fmt(k ** 3, 3)}`], ["g", "Kopierer", fmt(k * 100, 0) + " %"]]; },
  szene() {
    const k = ms.k, ink = "#1f2a2c", w0 = 32, h0 = 44, f = Math.min(k, 1.8);
    return { bild: szene(`<rect width="320" height="140" fill="#e3e8f4"/>${schild(12, 10, `Kopierer ${fmt(k * 100, 0)} %`, 132)}<rect x="24" y="${120 - h0}" width="${w0}" height="${h0}" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="42" cy="${120 - h0 / 2}" r="9" fill="#f2c766"/><path d="M76 96 h34" stroke="#e0674a" stroke-width="4"/><path d="M104 88 l10 8 -10 8" fill="none" stroke="#e0674a" stroke-width="4"/><rect x="128" y="${120 - h0 * f}" width="${w0 * f}" height="${h0 * f}" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="${128 + w0 * f / 2}" cy="${120 - h0 * f / 2}" r="${9 * f}" fill="#f2c766"/>${k > 1.8 ? `<text x="128" y="134" font-size="12" fill="${ink}">(verkleinert gezeichnet)</text>` : ""}`),
      satz: k === 1 ? "Der Kopierer steht auf 100 %: Länge, Fläche und Toner bleiben gleich." : `Der Kopierer ${k > 1 ? "vergrößert" : "verkleinert"} jede Länge auf das ${fmt(k, 1)}-Fache. Der gelbe Kreis braucht danach ${fmt(k * k, 2)}-mal so viel Toner.`, grenze: "Papierformate springen anders: Von DIN A4 auf A3 ist die Länge ×1,41, die Fläche ×2." };
  },
  steuer() { return [{ regler: "k", label: "Streckfaktor k", min: .5, max: 4, step: .5, wert: ms.k, farbe: "var(--a)", text: fmt(ms.k, 1), set: v => ms.k = v }, { knoepfe: [["k = 0,5", () => ms.k = .5, ms.k === .5], ["k = 2", () => ms.k = 2, ms.k === 2], ["k = 3", () => ms.k = 3, ms.k === 3]], n: 3 }]; }
};

/* ---------- 4. Umfang und Fläche ---------- */
const vUmfang = {
  id: "umfang", name: "Umfang", kl: "Kl. 5–7",
  etikett: () => `${um.U} m Zaun · Fläche <span class="zahl">${fmt(um.a * (um.U / 2 - um.a), 2)} m²</span>`,
  erklaer() { const { U, a } = um, b = U / 2 - a, mx = (U / 4) ** 2; return Math.abs(a - b) < 1e-9 ? `<b>Das Quadrat hat bei ${U} m Zaun die größte Fläche:</b> ${fmt(mx, 2)} m². Jedes andere Rechteck mit demselben Zaun ist kleiner.` : `<b>Gleicher Zaun, andere Fläche:</b> ${fmt(a, 1)} m × ${fmt(b, 1)} m ergibt ${fmt(a * b, 2)} m². Das Quadrat hätte ${fmt(mx, 2)} m². Je schmaler das Beet, desto kleiner die Fläche.`; },
  svg(W, H) {
    const { U, a } = um, b = U / 2 - a, breit = W >= 640, rw = breit ? W * .55 - 36 : W - 48, rh = breit ? H - TOP - 48 : (H - TOP) * .58 - 24;
    const u = Math.min(rw / (U / 2), rh / (U / 2)) * .92, x0 = fest ? fest.x0 : 24 + (rw - a * u) / 2, y0 = fest ? fest.y0 : TOP + 12 + (rh - b * u) / 2;
    lay = { x0, y0, u };
    let s = R(x0, y0, a * u, b * u, Math.abs(a - b) < 1e-9 ? F.mint : F.gold, 'fill-opacity=".22"');
    for (let i = 1; i < a; i++) s += L(x0 + i * u, y0, x0 + i * u, y0 + b * u, F.linie, 1);
    for (let j = 1; j < b; j++) s += L(x0, y0 + j * u, x0 + a * u, y0 + j * u, F.linie, 1);
    s += R(x0, y0, a * u, b * u, "none", `stroke="${F.kreide}" stroke-width="3"`);
    for (let i = 0; i <= a + 1e-9; i += 1) s += C(x0 + i * u, y0, 3.5, F.kreide) + C(x0 + i * u, y0 + b * u, 3.5, F.kreide);
    for (let j = 0; j <= b + 1e-9; j += 1) s += C(x0, y0 + j * u, 3.5, F.kreide) + C(x0 + a * u, y0 + j * u, 3.5, F.kreide);
    s += T(x0 + a * u / 2, y0 - 12, `a = ${fmt(a, 1)} m`, { s: 15, a: "middle", f: F.a, w: 700, k: "h" }) + T(x0 + a * u + 12, y0 + b * u / 2 + 5, `b = ${fmt(b, 1)} m`, { s: 15, f: F.sky, w: 700, k: "h" });
    if (a * u > 90 && b * u > 30) s += T(x0 + a * u / 2, y0 + b * u / 2 + 7, `${fmt(a * b, 2)} m²`, { s: 18, a: "middle", f: F.kreide, w: 700, k: "z h" });
    s += griff(x0 + a * u, y0 + b * u, "ecke", F.a, 9);
    // Fläche in Abhängigkeit von a
    const gx = breit ? W * .55 + 24 : 56, gw = breit ? W - gx - 32 : W - 88, gy0 = breit ? TOP + 40 : TOP + rh + 48, gy1 = H - 36, mx = (U / 4) ** 2;
    if (gy1 - gy0 < 60) return s;
    lay.gx = gx; lay.gw = gw;
    const X = v => gx + v / (U / 2) * gw, Y = v => gy1 - v / (mx * 1.15) * (gy1 - gy0);
    s += L(gx, gy1, gx + gw, gy1, F.schwach, 1.5) + L(gx, gy0 - 10, gx, gy1, F.schwach, 1.5);
    let d = ""; for (let i = 0; i <= 80; i++) { const v = U / 2 * i / 80; d += (i ? "L" : "M") + X(v).toFixed(1) + " " + Y(v * (U / 2 - v)).toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="${F.sky}" stroke-width="3"/>` + C(X(U / 4), Y(mx), 5, F.mint) + T(X(U / 4), Y(mx) - 12, `Quadrat: ${fmt(mx, 2)} m²`, { s: 13, a: "middle", f: F.mint, w: 700, k: "h" });
    s += L(X(a), gy1, X(a), Y(a * b), F.a, 1.5, 'stroke-dasharray="4 4"') + griff(X(a), Y(a * b), "kurve", F.a, 8);
    return s + T(gx + gw, gy1 + 22, "Seite a", { s: 12, a: "end", f: F.leise }) + T(gx + 6, gy0 - 14, "Fläche", { s: 12, f: F.leise });
  },
  tipp: "Ecke oder Punkt ziehen",
  griff(name, x, y, phase) {
    if (phase === "start") return zieh2.start(); if (phase === "ende") return zieh2.ende();
    const L0 = lage(), v = name === "kurve" ? (x - L0.gx) / L0.gw * um.U / 2 : (x - L0.x0) / L0.u;
    um.a = clamp(Math.round(v * 2) / 2, .5, um.U / 2 - .5);
  },
  werte() { const { U, a } = um, b = U / 2 - a; return [["a", "Seiten", `${fmt(a, 1)} m × ${fmt(b, 1)} m`], ["", "Umfang", U + " m"], ["g", "Fläche", fmt(a * b, 2) + " m²"], ["m", "größte Fläche (Quadrat)", fmt((U / 4) ** 2, 2) + " m²"]]; },
  szene() {
    const { U, a } = um, b = U / 2 - a, k = Math.min(200 / (U / 2), 80 / (U / 2)) * 1.6, w = a * k, h = b * k, x = 160 - w / 2, y = 78 - h / 2, ink = "#1f2a2c";
    const cols = Math.max(1, Math.floor(a)), rows = Math.max(1, Math.floor(b)); let posts = ""; for (let i = 0; i <= a; i++) posts += `<rect x="${x + i * k - 2}" y="${y - 5}" width="4" height="10" fill="${ink}"/><rect x="${x + i * k - 2}" y="${y + h - 5}" width="4" height="10" fill="${ink}"/>`;
    return { bild: szene(`<rect width="320" height="140" fill="#a9c77c"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8a5a36" stroke="#5c3b22" stroke-width="2"/>${Array.from({ length: cols * rows }, (_, i) => `<circle cx="${x + (i % cols + .5) * w / cols}" cy="${y + (Math.floor(i / cols) + .5) * h / rows}" r="${Math.min(4, w / cols * .25, h / rows * .25)}" fill="#6fbf5a"/>`).join("")}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#f3efe6" stroke-width="2.5" stroke-dasharray="2 3"/>${posts}${schild(12, 10, "Gemüsebeet", 104)}`),
      satz: `Mit ${U} m Zaun steckst du ein Beet von ${fmt(a, 1)} m mal ${fmt(b, 1)} m ab: ${fmt(a * b, 2)} m² Platz zum Pflanzen.` };
  },
  steuer() { return [{ regler: "U", label: "Zaun (Umfang)", min: 12, max: 36, step: 2, wert: um.U, farbe: "var(--tinte)", text: um.U + " m", set: v => { um.U = v; um.a = Math.min(um.a, v / 2 - .5); } }, { regler: "ua", label: "Seite a", min: .5, max: um.U / 2 - .5, step: .5, wert: um.a, farbe: "var(--a)", text: fmt(um.a, 1) + " m", set: v => um.a = v }]; }
};

MW.bereich("geo", {
  name: "Geometrie", kl: "Kl. 5–10", lead: "Ziehe, drehe und vergrößere. Das Modell misst mit und zeigt, was immer gilt.",
  ansichten: [vDreieck, vViereck, vMass, vUmfang],
  karten: [
    ["Ein Quadrat ist kein Rechteck.", "<b>Doch.</b> Es hat vier rechte Winkel – also ist es ein Rechteck mit gleich langen Seiten. Im Haus der Vierecke leuchten alle sieben Namen.", () => { Object.assign(vi, { a: 4, b: 4, phi: 90, rot: 0 }); return "viereck"; }],
    ["Ein Quadrat auf der Ecke ist eine Raute, kein Quadrat mehr.", "<b>Es bleibt ein Quadrat.</b> Drehen ändert keine Seite und keinen Winkel.", () => { Object.assign(vi, { a: 4, b: 4, phi: 90, rot: 45 }); return "viereck"; }],
    ["Die Höhe liegt immer im Dreieck.", "<b>Nein.</b> Im stumpfwinkligen Dreieck liegen zwei Höhen außerhalb (rot gestrichelt).", () => { tri.P = [[2, 1.5], [7, 1.5], [10, 4.5]]; tri.hoehen = true; tri.quadrate = false; geo = null; return "dreieck"; }],
    ["Die Winkelsumme hängt von der Form des Dreiecks ab.", "<b>Nein.</b> Ziehe die Ecken, wie du willst: Die drei Winkel füllen immer genau den Halbkreis, 180°.", () => { tri.P = [[1, 1], [11, 2], [6, 7.5]]; tri.hoehen = false; tri.quadrate = false; geo = null; return "dreieck"; }],
    ["a² + b² = c² gilt in jedem Dreieck.", "<b>Nein, nur im rechtwinkligen.</b> Hier sind die zwei kleinen Quadrate zusammen größer als das große. Drücke „Rechter Winkel“.", () => { tri.P = [[2, 1.5], [9, 1.5], [4, 6.5]]; tri.hoehen = false; tri.quadrate = true; geo = null; return "dreieck"; }],
    ["Doppelte Seitenlänge heißt doppelte Fläche.", "<b>Nein, vierfache.</b> Vier Originalquadrate passen hinein, beim Würfel sogar acht.", () => { ms.k = 2; return "mass"; }],
    ["Gleicher Umfang heißt gleiche Fläche.", "<b>Nein.</b> Mit 20 m Zaun hat 1 m × 9 m nur 9 m², das Quadrat 5 m × 5 m aber 25 m².", () => { Object.assign(um, { U: 20, a: 1 }); return "umfang"; }]
  ]
});
}
