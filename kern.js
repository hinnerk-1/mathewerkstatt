"use strict";
/* Gemeinsame Werkzeuge: Zahlen, Brüche, SVG-Bausteine, Register der Ansichten */
const MW = window.MW = { bereiche: {}, karten: {} };

/* Farben auf der Schiefertafel */
MW.F = {
  kreide: "#f3efe6", leise: "rgba(243,239,230,.62)", schwach: "rgba(243,239,230,.28)", linie: "rgba(243,239,230,.12)", tafel: "#1b2528",
  a: "#ff8f70", b: "#c4a7ff", gold: "#f6c453", mint: "#67d4b1", sky: "#78b6ff", falsch: "#ff5f6d",
  schoko: "#8a5230", schokoH: "#b5764a", schokoD: "#5e3720"
};
MW.still = matchMedia("(prefers-reduced-motion: reduce)").matches;

MW.fmt = (n, d = 2) => {
  if (!isFinite(n)) return "–";
  const v = +n.toFixed(d);
  return (Object.is(v, -0) ? 0 : v).toLocaleString("de-DE", { maximumFractionDigits: d }).replace(/-/g, "−");
};
MW.pct = (x, d = 1) => MW.fmt(x * 100, d) + " %";
MW.gcd = (a, b) => b ? MW.gcd(b, a % b) : Math.abs(a);
MW.kgv = (a, b) => a / MW.gcd(a, b) * b;
MW.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Dezimalzahl mit Periode (Überstrich) */
MW.dezimal = (a, b) => {
  if (b === 0) return "–";
  const ganz = Math.floor(a / b); let r = a % b, ziffern = "", seen = new Map(), per = -1;
  while (r && ziffern.length < 16) { if (seen.has(r)) { per = seen.get(r); break; } seen.set(r, ziffern.length); r *= 10; ziffern += Math.floor(r / b); r %= b; }
  const ov = s => [...s].map(c => c + "̅").join("");
  const nach = per < 0 ? ziffern : ziffern.slice(0, per) + ov(ziffern.slice(per));
  return ganz + (nach ? "," + nach : "");
};

/* Bruch im Text (HTML) */
MW.fr = (z, n) => `<span class="fr"><span>${z}</span><span>${n}</span></span>`;

/* SVG: Text. o = { s: Größe, f: Farbe, a: Ausrichtung, w: Gewicht, k: Klassen } */
MW.T = (x, y, s, o = {}) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.s || 14}" fill="${o.f || MW.F.kreide}" text-anchor="${o.a || "start"}" font-weight="${o.w || 500}"${o.k ? ` class="${o.k}"` : ""}${o.st ? ` font-style="${o.st}"` : ""}>${s}</text>`;

/* SVG: gesetzter Bruch, y = Bruchstrich */
MW.FRw = (z, n, s) => Math.max(String(z).length, String(n).length) * s * .56 + s * .36;
MW.FR = (x, y, z, n, s = 22, f = MW.F.kreide, halo = true) => {
  const w = MW.FRw(z, n, s), k = halo ? "m h" : "m";
  return `<g fill="${f}" font-size="${s}" text-anchor="middle" font-weight="600">` +
    `<text class="${k}" x="${x.toFixed(1)}" y="${(y - s * .2).toFixed(1)}">${z}</text>` +
    `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - s * .045).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1.6, s * .075).toFixed(1)}" rx="1"/>` +
    `<text class="${k}" x="${x.toFixed(1)}" y="${(y + s * .76).toFixed(1)}">${n}</text></g>`;
};

/* SVG: Linie, Kreis, Rechteck */
MW.L = (x1, y1, x2, y2, f = MW.F.kreide, w = 2, extra = "") =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${f}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
MW.C = (x, y, r, fill, extra = "") => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" ${extra}/>`;
MW.R = (x, y, w, h, fill, extra = "") => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${fill}" ${extra}/>`;
MW.P = pts => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ") + " Z";

/* Szenenbild: festes Format 320 × 140, Schild oben links */
MW.szene = inner => `<svg viewBox="0 0 320 140" role="img">${inner}</svg>`;
MW.schild = (x, y, t, w) => {
  w = w || t.length * 7.4 + 28;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="26" rx="6" fill="#fffaf0" stroke="#1f2a2c" stroke-width="2"/><text x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#1f2a2c">${t}</text></g>`;
};

/* Gleichbleibender Zufall (für Szenen) */
MW.rand = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Register: MW.bereich("bruch", { name, kl, lead, ansichten: [...] }) */
MW.bereich = (id, def) => { MW.bereiche[id] = def; };

/* Anfassen im Modell
   MW.griff: Ziehpunkt (data-griff), große unsichtbare Trefferfläche
   MW.stepper: „− Wert +“ zum Antippen (data-klick), ausr = "end" (rechtsbündig) oder "start" */
MW.griff = (x, y, name, f = MW.F.gold, r = 10) =>
  `<g data-griff="${name}">${MW.C(x, y, 26, "rgba(0,0,0,0)")}${MW.C(x, y, r * 1.9, f, 'opacity=".22"')}${MW.C(x, y, r, f, `stroke="${MW.F.tafel}" stroke-width="3"`)}${MW.C(x, y, r * .35, MW.F.tafel, 'opacity=".55"')}</g>`;
MW.stepper = (x, y, text, km, kp, ausr = "end", f = MW.F.kreide, aus = []) => {
  const w = text.length * 7.2 + 10, r = 14, ges = w + 4 * r + 6, x0 = ausr === "end" ? x - ges : x;
  const knopf = (cx, t, k, off) => `<g data-klick="${k}"${off ? ' opacity=".3"' : ""}>${MW.C(cx, y, 22, "rgba(0,0,0,0)")}${MW.C(cx, y, r, "rgba(243,239,230,.12)", `stroke="${f}" stroke-opacity=".5" stroke-width="1.5"`)}${MW.T(cx, y + 6, t, { s: 19, a: "middle", f, w: 700 })}</g>`;
  return knopf(x0 + r, "−", km, aus[0]) + MW.T(x0 + 2 * r + 3 + w / 2, y + 5, text, { s: 13.5, a: "middle", f, w: 600, k: "h" }) + knopf(x0 + ges - r, "+", kp, aus[1]);
};
