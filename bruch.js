"use strict";
/* Bereich Brüche und Prozente (Klasse 5–8): Tafel und Zahlenstrahl als ein System */
{
const { F, fmt, pct, gcd, kgv, clamp, dezimal, fr, T, FR, FRw, L, C, R, szene, schild, griff, stepper } = MW;
const TOP = 72;
const TEILE = { 1: "Ganzen", 2: "Halben", 3: "Dritteln", 4: "Vierteln", 5: "Fünfteln", 6: "Sechsteln", 7: "Siebteln", 8: "Achteln", 9: "Neunteln", 10: "Zehnteln", 12: "Zwölfteln" };
const lay = {}; // Lage der Ziehpunkte aus dem letzten Zeichnen
let fest = null; // Maßstab des Zahlenstrahls, solange der Punkt gezogen wird

const s1 = { z: 3, n: 4, letzte: null };
const s2 = { za: 1, na: 3, zb: 1, nb: 4, hn: false };
const s3 = { op: "plus", za: 1, na: 2, zb: 1, nb: 3, falsch: false };
const s4 = { modus: "anteil", G: 200, p: 25, v: 10, q: 15 };

/* Zahlenstrahl mit Ganzen, feinen Strichen oben (fa) und unten (fb) */
function strahl(x0, SW, y, max, fa, fb, farbeA = F.leise, farbeB = F.leise) {
  const u = SW / max, X = v => x0 + v * u; let s = L(x0 - 12, y, x0 + SW + 12, y, F.kreide, 2.5);
  if (fa) for (let i = 0; i <= max * fa; i++) s += L(X(i / fa), y - 8, X(i / fa), y, farbeA, 2);
  if (fb) for (let i = 0; i <= max * fb; i++) s += L(X(i / fb), y, X(i / fb), y + 8, farbeB, 2);
  for (let i = 0; i <= max; i++) s += L(X(i), y - 14, X(i), y + 14, F.kreide, 2.5) + T(X(i), y + 36, i, { s: 20, a: "middle", k: "m h", w: 600 });
  return { s, X };
}
const punkt = (x, y, f, r = 9) => C(x, y, r * 1.9, f, 'opacity=".22"') + C(x, y, r, f, `stroke="${F.tafel}" stroke-width="3"`);

/* Tafelstücke: n Stücke über die Breite w, die ersten k hervorgehoben */
function tafel(x, y, w, h, n, k, farbe, klick, off = 0) {
  let s = "", cw = w / n, g = Math.min(3, cw * .12);
  for (let i = 0; i < n; i++) {
    const an = i < k, px = x + i * cw + g / 2, pw = cw - g;
    if (klick) s += `<g data-klick="${klick}${off + i + 1}">`;
    if (farbe === "schoko") {
      s += R(px, y, pw, h, an ? F.schokoH : F.schoko, `rx="4" opacity="${an ? 1 : .26}"`);
      if (an) s += R(px + 3, y + 3, pw - 6, h * .32, "rgba(255,255,255,.16)", 'rx="3"') + R(px, y + h - 5, pw, 5, F.schokoD, 'rx="2"');
    } else s += R(px, y, pw, h, an ? farbe : "rgba(243,239,230,.07)", `rx="4" ${an ? "" : `stroke="${F.schwach}" stroke-width="1"`}`);
    if (klick) s += "</g>";
  }
  return s + R(x - 1, y - 1, w + 2, h + 2, "none", `rx="6" stroke="${F.schwach}" stroke-width="1.5"`);
}

/* ---------- 1. Bruch ---------- */
const vBruch = {
  id: "bruch", name: "Bruch", kl: "Kl. 5–6",
  etikett: () => `<span class="zahl">${fr(s1.z, s1.n)}</span> ${s1.z > s1.n ? "Tafeln" : "Tafel"}`,
  erklaer() {
    const { z, n, letzte } = s1, g = gcd(z, n) || 1;
    if (letzte) return `<b>${letzte.art === "kurz" ? "Gekürzt" : "Erweitert"}:</b> Aus ${fr(letzte.z, letzte.n)} wurde ${fr(z, n)}. Es sind ${letzte.art === "kurz" ? "weniger, größere" : "mehr, kleinere"} Stücke, aber gleich viel Schokolade. Der Punkt auf dem Zahlenstrahl bleibt stehen.`;
    let d = n / g; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    const stuecke = n === 1 ? `${z} ${z === 1 ? "ganze Tafel" : "ganze Tafeln"} (nicht in Stücke geteilt)` : z > n ? `${z} Stücke, von denen je ${n} gleich große eine Tafel ergeben` : `${z} von ${n} gleich großen Stücken einer Tafel`;
    return `<b>${fr(z, n)} ist eine einzige Zahl:</b> ${stuecke}. Auf dem Zahlenstrahl ist das genau ein Punkt bei ${dezimal(z, n)}.` +
      (d > 1 ? " Die Dezimalzahl hat eine Periode: Die Ziffern unter dem Strich wiederholen sich ohne Ende." : "");
  },
  svg(W, H) {
    const { z, n } = s1, val = z / n, max = fest ? fest.max : z > n ? 2 : 1, x0 = W < 520 ? 24 : 40, SW = W - 2 * x0, u = SW / max;
    const th = clamp(Math.min(u * .5, H - TOP - 206), 36, 170), y0 = TOP + 36 + Math.max(0, (H - TOP - th - 206) / 2), ys = y0 + th + 64;
    let s = "";
    for (let g = 0; g < max; g++) s += tafel(x0 + g * u, y0, u, th, n, clamp(z - g * n, 0, n), "schoko", "z:", g * n);
    s += stepper(x0, y0 - 22, `Zähler ${z}`, "z-", "z+", "start", F.a, [z <= 0, z >= 2 * n]) + stepper(x0 + SW, y0 - 22, `Nenner ${n}`, "n-", "n+", "end", F.b, [n <= 1, n >= 12]);
    const xp = x0 + val * u, st = strahl(x0, SW, ys, max, n, 0, F.leise);
    lay.bruch = { x0, u, max };
    s += L(xp, y0 + th + 4, xp, ys - 12, F.gold, 2, 'stroke-dasharray="5 6"') + st.s + griff(xp, ys, "p", F.gold);
    const fw = FRw(z, n, 26), lab = `= ${dezimal(z, n)}`, bw = fw + 16 + lab.length * 11, xl = clamp(xp - fw / 2, 8, W - bw - 8);
    s += FR(xl + fw / 2, ys + 72, z, n, 26, F.gold) + T(xl + fw + 10, ys + 80, lab, { s: 22, f: F.gold, k: "m h", w: 600 });
    return s;
  },
  tipp: "Stücke antippen · Punkt ziehen",
  klick(k) {
    const [a, b] = k.split(":"); s1.letzte = null;
    if (a === "z" && b) { const v = +b; s1.z = v === s1.z ? v - 1 : v; }
    else if (k === "z-") s1.z = Math.max(0, s1.z - 1); else if (k === "z+") s1.z = Math.min(2 * s1.n, s1.z + 1);
    else if (k === "n-") { s1.n = Math.max(1, s1.n - 1); s1.z = Math.min(s1.z, 2 * s1.n); } else if (k === "n+") s1.n = Math.min(12, s1.n + 1);
  },
  griff(name, x, y, phase) {
    if (phase === "start") { fest = { max: lay.bruch.max }; return; } if (phase === "ende") { fest = null; return; }
    if (x === undefined) return; const L0 = fest || lay.bruch; s1.letzte = null; s1.z = clamp(Math.round((x - lay.bruch.x0) / lay.bruch.u * s1.n), 0, (L0.max || 2) * s1.n);
  },
  werte() {
    const { z, n } = s1, g = gcd(z, n) || 1, ganz = Math.floor(z / n), rest = z % n;
    return [["g", "Dezimalzahl", dezimal(z, n)], ["g", "Prozent", pct(z / n, 1)],
      ["a", g > 1 ? "gekürzt" : "schon gekürzt", fr(z / g, n / g)],
      ["", "Ganze", z < n ? "weniger als 1" : rest ? `${ganz} und ${fr(rest, n)}` : String(ganz)]];
  },
  szene() {
    const { z, n } = s1, voll = Math.min(z, n), zwei = z > n;
    const pizza = (cx, cy, Rr, k) => {
      let s = C(cx, cy, Rr + 6, "#e9e2d4");
      for (let i = 0; i < n; i++) {
        const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, am = (a0 + a1) / 2, an = i < k, d = an ? 6 : 0, ox = cx + Math.cos(am) * d, oy = cy + Math.sin(am) * d;
        const p = n === 1 ? `M${ox + Rr} ${oy} A${Rr} ${Rr} 0 1 1 ${ox - Rr} ${oy} A${Rr} ${Rr} 0 1 1 ${ox + Rr} ${oy}Z` : `M${ox} ${oy} L${ox + Math.cos(a0) * Rr} ${oy + Math.sin(a0) * Rr} A${Rr} ${Rr} 0 0 1 ${ox + Math.cos(a1) * Rr} ${oy + Math.sin(a1) * Rr} Z`;
        s += `<path d="${p}" fill="${an ? "#f2c766" : "#f6e7c4"}" stroke="${an ? "#c27c2c" : "#dcc9a4"}" stroke-width="3" stroke-linejoin="round"/>`;
        if (an) for (let j = 0; j < 2; j++) { const rr = Rr * (.42 + j * .3), aa = am + (j ? .12 : -.1); s += C(ox + Math.cos(aa) * rr, oy + Math.sin(aa) * rr, Math.max(2.5, Rr * .09), "#c2452d"); }
      }
      return s;
    };
    const bild = szene(`<rect width="320" height="140" fill="#efe7d8"/>` + (zwei ? pizza(62, 76, 42, n) + pizza(160, 76, 42, z - n) : pizza(96, 76, 54, voll)) +
      schild(214, 16, "Pizza", 92) + `<g transform="translate(0 0)">${FR(260, 82, z, n, 28, "#1f2a2c", false)}</g>` + `<text x="260" y="128" text-anchor="middle" font-size="12" fill="#5d6669">${zwei ? "Pizzen" : "einer Pizza"}</text>`);
    return { bild, satz: `Jede Pizza ist in ${n} gleich große Stücke geteilt. ${z} ${z === 1 ? "Stück liegt" : "Stücke liegen"} auf deinem Teller: ${fmt(z / n * 100, 1)} % ${zwei ? "von einer Pizza, also mehr als eine ganze" : "der Pizza"}.`, grenze: "Echte Pizzastücke sind selten gleich groß. Ein Bruch setzt gleich große Teile voraus." };
  },
  steuer() {
    const { z, n } = s1, g = gcd(z, n) || 1;
    return [
      { regler: "z", label: "Zähler", min: 0, max: 2 * n, step: 1, wert: z, farbe: "var(--a)", text: z, set: v => { s1.z = v; s1.letzte = null; } },
      { regler: "n", label: "Nenner", min: 1, max: 12, step: 1, wert: n, farbe: "var(--b)", text: n, set: v => { s1.n = v; s1.z = Math.min(s1.z, 2 * v); s1.letzte = null; } },
      { knoepfe: [["Erweitern ×2", () => erw(2), undefined, n * 2 > 12], ["Erweitern ×3", () => erw(3), undefined, n * 3 > 12], ["Kürzen", kurz, undefined, g === 1 || z === 0]] }
    ];
  }
};
function erw(f) { s1.letzte = { art: "erw", z: s1.z, n: s1.n }; s1.z *= f; s1.n *= f; }
function kurz() { if (s1.z === 0) return; const g = gcd(s1.z, s1.n) || 1; s1.letzte = { art: "kurz", z: s1.z, n: s1.n }; s1.z /= g; s1.n /= g; }

/* ---------- 2. Vergleichen ---------- */
const vVergl = {
  id: "vergl", name: "Vergleich", kl: "Kl. 5–6",
  zeichen: () => { const a = s2.za / s2.na, b = s2.zb / s2.nb; return Math.abs(a - b) < 1e-9 ? "=" : a > b ? "&gt;" : "&lt;"; },
  etikett() { return `<span style="color:${F.a}">${fr(s2.za, s2.na)}</span> ${this.zeichen()} <span style="color:${F.b}">${fr(s2.zb, s2.nb)}</span>`; },
  erklaer() {
    const { za, na, zb, nb, hn } = s2, H = kgv(na, nb), zA = za * H / na, zB = zb * H / nb;
    if (hn) return `<b>Gleichnamig gemacht:</b> Beide Tafeln in ${H} gleiche Stücke geteilt. A hat ${zA}, B hat ${zB} davon. Jetzt entscheidet der Zähler.`;
    if (na !== nb && za === zb && za > 0) return `<b>Gleicher Zähler, verschiedene Nenner:</b> Je mehr Stücke eine Tafel hat, desto kleiner ist jedes Stück. Darum ist ${fr(za, Math.max(na, nb))} kleiner als ${fr(za, Math.min(na, nb))}.`;
    if (za * nb === zb * na) return `<b>Beide Brüche sind gleich groß:</b> Sie liegen auf demselben Punkt des Zahlenstrahls${za === 0 ? " (beide sind 0)" : ""}. Verschieden sind nur die Stücke, in die die Tafeln geteilt sind.`;
    return `<b>Beide Tafeln sind gleich groß.</b> Der Punkt weiter rechts auf dem Zahlenstrahl ist der größere Bruch. Mit dem Hauptnenner ${H} siehst du es auch an den Zählern.`;
  },
  svg(W, H) {
    const { za, na, zb, nb, hn } = s2, a = za / na, b = zb / nb, Hn = kgv(na, nb), x0 = 84, SW = W - x0 - 32;
    const th = clamp((H - TOP - 170) / 2.8, 30, 76), yA = TOP + 30 + Math.max(0, (H - TOP - 30 - 2 * th - 150) / 2), yB = yA + th + 44, ys = yB + th + 56;
    let s = tafel(x0, yA, SW, th, na, za, F.a, "za:") + tafel(x0, yB, SW, th, nb, zb, F.b, "zb:");
    s += stepper(x0 + SW, yA - 20, `${na} Stücke`, "na-", "na+", "end", F.a, [na <= 1, na >= 12]) + stepper(x0 + SW, yB - 18, `${nb} Stücke`, "nb-", "nb+", "end", F.b, [nb <= 1, nb >= 12]);
    lay.vergl = { x0, SW };
    if (hn) [yA, yB].forEach(y => { for (let i = 1; i < Hn; i++) s += L(x0 + SW * i / Hn, y + 4, x0 + SW * i / Hn, y + th - 4, "rgba(27,37,40,.55)", 1.5, 'stroke-dasharray="3 3"'); });
    s += T(18, yA + th / 2 + 9, "A", { s: 26, f: F.a, w: 700 }) + FR(56, yA + th / 2, za, na, 20, F.a);
    s += T(18, yB + th / 2 + 9, "B", { s: 26, f: F.b, w: 700 }) + FR(56, yB + th / 2, zb, nb, 20, F.b);
    if (hn) { s += T(x0, yA - 12, `= ${za * Hn / na} von ${Hn}`, { s: 13, f: F.a, w: 600 }); s += T(x0, yB - 12, `= ${zb * Hn / nb} von ${Hn}`, { s: 13, f: F.b, w: 600 }); }
    const st = strahl(x0, SW, ys, 1, hn ? Hn : na, hn ? Hn : nb, F.a, F.b), xa = x0 + a * SW, xb = x0 + b * SW;
    s += L(xa, yA + th + 2, xa, ys - 10, F.a, 2, 'stroke-dasharray="5 6"') + L(xb, yB + th + 2, xb, ys - 10, F.b, 2, 'stroke-dasharray="5 6"');
    return s + st.s + griff(xb, ys, "b", F.b, 8) + griff(xa, ys, "a", F.a, 8) + T(xa, ys - 24, "A", { s: 15, a: "middle", f: F.a, w: 700, k: "h" }) + T(xb, ys + 62, "B", { s: 15, a: "middle", f: F.b, w: 700, k: "h" });
  },
  tipp: "Stücke antippen · Punkte ziehen",
  klick(k) {
    const [a, b] = k.split(":");
    if (a === "za" && b) s2.za = +b === s2.za ? +b - 1 : +b; else if (a === "zb" && b) s2.zb = +b === s2.zb ? +b - 1 : +b;
    else if (k === "na-") { s2.na = Math.max(1, s2.na - 1); s2.za = Math.min(s2.za, s2.na); } else if (k === "na+") s2.na = Math.min(12, s2.na + 1);
    else if (k === "nb-") { s2.nb = Math.max(1, s2.nb - 1); s2.zb = Math.min(s2.zb, s2.nb); } else if (k === "nb+") s2.nb = Math.min(12, s2.nb + 1);
  },
  griff(name, x) { if (x === undefined) return; const v = clamp((x - lay.vergl.x0) / lay.vergl.SW, 0, 1); if (name === "a") s2.za = Math.round(v * s2.na); else s2.zb = Math.round(v * s2.nb); },
  werte() {
    const { za, na, zb, nb } = s2, H = kgv(na, nb);
    return [["a", "A als Dezimalzahl", dezimal(za, na)], ["b", "B als Dezimalzahl", dezimal(zb, nb)], ["", "Hauptnenner", H], ["", "gleichnamig", `${fr(za * H / na, H)} und ${fr(zb * H / nb, H)}`]];
  },
  szene() {
    const { za, na, zb, nb } = s2;
    const kuchen = (cx, n, k, f) => { let s = C(cx, 74, 46, "#e6dccb"); for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, an = i < k, r = 40; s += n === 1 ? C(cx, 74, r, an ? f : "#f3ead8", 'stroke="#8a6a44" stroke-width="2.5"') : `<path d="M${cx} 74 L${cx + Math.cos(a0) * r} ${74 + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${74 + Math.sin(a1) * r}Z" fill="${an ? f : "#f3ead8"}" stroke="#8a6a44" stroke-width="2.5" stroke-linejoin="round"/>`; } return s; };
    return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${kuchen(80, na, za, "#e8846a")}${kuchen(240, nb, zb, "#a68ad8")}${schild(90, 8, "Zwei gleiche Kuchen", 140)}` +
      `<text x="80" y="134" text-anchor="middle" font-size="13" font-weight="700" fill="#b4462b">A: ${za} von ${na}</text><text x="240" y="134" text-anchor="middle" font-size="13" font-weight="700" fill="#6d48b5">B: ${zb} von ${nb}</text>`),
      satz: `Zwei gleich große Kuchen: Von A bekommst du ${za} von ${na} Stücken, von B ${zb} von ${nb} Stücken.`,
      grenze: "Vergleichen geht nur bei gleich großen Ganzen: Ein Drittel einer großen Pizza kann mehr sein als die Hälfte einer kleinen." };
  },
  steuer() {
    return [
      { regler: "za", label: "Zähler A", min: 0, max: s2.na, step: 1, wert: s2.za, farbe: "var(--a)", text: s2.za, set: v => s2.za = v },
      { regler: "na", label: "Nenner A", min: 1, max: 12, step: 1, wert: s2.na, farbe: "var(--a)", text: s2.na, set: v => { s2.na = v; s2.za = Math.min(s2.za, v); } },
      { regler: "zb", label: "Zähler B", min: 0, max: s2.nb, step: 1, wert: s2.zb, farbe: "var(--b)", text: s2.zb, set: v => s2.zb = v },
      { regler: "nb", label: "Nenner B", min: 1, max: 12, step: 1, wert: s2.nb, farbe: "var(--b)", text: s2.nb, set: v => { s2.nb = v; s2.zb = Math.min(s2.zb, v); } },
      { knoepfe: [["Auf den Hauptnenner bringen", () => s2.hn = !s2.hn, s2.hn]], n: 1 }
    ];
  }
};

/* ---------- 3. Rechnen ---------- */
const vRechn = {
  id: "rechn", name: "Rechnen", kl: "Kl. 6–7",
  etikett() {
    const { op, za, na, zb, nb } = s3;
    if (op === "plus") { const H = kgv(na, nb), sz = za * H / na + zb * H / nb, g = gcd(sz, H) || 1; return `${fr(za, na)} + ${fr(zb, nb)} = <span class="zahl">${fr(sz / g, H / g)}</span>`; }
    const p = za * zb, q = na * nb, g = gcd(p, q) || 1; return `${fr(za, na)} von ${fr(zb, nb)} = <span class="zahl">${fr(p / g, q / g)}</span>`;
  },
  erklaer() {
    const { op, za, na, zb, nb, falsch } = s3, a = za / na, b = zb / nb, H = kgv(na, nb);
    if (op === "plus") {
      const t = `<b>Erst gleich große Stücke:</b> Mit dem Hauptnenner ${H} wird ${fr(za, na)} zu ${fr(za * H / na, H)} und ${fr(zb, nb)} zu ${fr(zb * H / nb, H)}. Dann werden nur die Zähler addiert.`;
      if (!falsch) return t;
      const fv = (za + zb) / (na + nb), links = fv < Math.max(a, b) - 1e-9, gleich = Math.abs(fv - (a + b)) < 1e-9;
      return t + ` Das falsche Ergebnis ${fr(za + zb, na + nb)} ` + (gleich ? "liegt hier zufällig am selben Punkt wie die richtige Summe, weil beide Summanden 0 sind." : links ? "liegt auf dem Strahl sogar links von einem Summanden: Eine Summe kann nicht kleiner sein als ihre Teile." : "liegt genau bei einem Summanden, als wäre nichts dazugekommen. Die Summe muss weiter rechts liegen.");
    }
    const pr = a * b;
    return `<b>${fr(za, na)} von ${fr(zb, nb)}:</b> Die gelbe Fläche ist ${pr < Math.min(a, b) - 1e-9 ? "kleiner als die rote Spalte und kleiner als die lila Zeile" : "nicht kleiner als beide Faktoren"}. Mit einem Faktor unter 1 wird das Ergebnis kleiner, nicht größer.`;
  },
  svg(W, H) {
    const { op, za, na, zb, nb, falsch } = s3, a = za / na, b = zb / nb, Hn = kgv(na, nb);
    let s = "";
    if (op === "plus") {
      const sum = a + b, max = sum > 1 + 1e-9 ? 2 : 1, x0 = 84, SW = W - x0 - 32, u = SW / max;
      const th = clamp((H - TOP - 190) / 3.9, 24, 60), y1 = TOP + 30 + Math.max(0, (H - TOP - 30 - 3 * th - 80 - 130) / 2), y2 = y1 + th + 40, y3 = y2 + th + 40, ys = y3 + th + 56;
      s += tafel(x0, y1, u, th, na, za, F.a, "ra:") + tafel(x0, y2, u, th, nb, zb, F.b, "rb:");
      s += stepper(x0 + SW, y1 - 18, `${na} Stücke`, "rna-", "rna+", "end", F.a, [na <= 1, na >= 8]) + stepper(x0 + SW, y2 - 18, `${nb} Stücke`, "rnb-", "rnb+", "end", F.b, [nb <= 1, nb >= 8]);
      // Summenzeile: Hauptnenner-Stücke, erst A dann B
      const zA = za * Hn / na, zB = zb * Hn / nb, cw = u / Hn;
      for (let i = 0; i < max * Hn; i++) { const f = i < zA ? F.a : i < zA + zB ? F.b : null; s += R(x0 + i * cw + 1, y3, cw - 2, th, f || "rgba(243,239,230,.07)", `rx="3" ${f ? "" : `stroke="${F.schwach}"`}`); }
      s += T(18, y1 + th / 2 + 8, "A", { s: 22, f: F.a, w: 700 }) + T(18, y2 + th / 2 + 8, "B", { s: 22, f: F.b, w: 700 }) + T(18, y3 + th / 2 + 7, "A+B", { s: 17, f: F.gold, w: 700 });
      s += T(x0 + SW, y3 - 8, `in ${TEILE[Hn] || "Stücken von 1/" + Hn}: ${zA} + ${zB} = ${zA + zB} ${Hn === 1 ? (zA + zB === 1 ? "Ganzes" : "Ganze") : zA + zB === 1 ? "Stück" : "Stücke"}`, { s: 13, a: "end", f: F.gold, w: 600 });
      const st = strahl(x0, SW, ys, max, Hn, 0), xs = x0 + sum * u;
      s += L(xs, y3 + th + 2, xs, ys - 10, F.gold, 2, 'stroke-dasharray="5 6"') + st.s + punkt(xs, ys, F.gold);
      if (falsch) { const fv = (za + zb) / (na + nb), xf = x0 + fv * u; s += C(xf, ys, 9, "none", `stroke="${F.falsch}" stroke-width="3"`) + L(xf - 6, ys - 6, xf + 6, ys + 6, F.falsch, 3) + L(xf - 6, ys + 6, xf + 6, ys - 6, F.falsch, 3) + FR(xf, ys + 70, za + zb, na + nb, 20, F.falsch) + T(xf + 18, ys + 76, "falsch", { s: 14, f: F.falsch, w: 700, k: "h" }); }
      const g = gcd(zA + zB, Hn) || 1; s += FR(clamp(xs + 30, 30, W - 20), ys - 30, (zA + zB) / g, Hn / g, 20, F.gold);
      return s;
    }
    const S = clamp(Math.min(H - TOP - 64, W - 140), 120, 440), x0 = (W - S) / 2 + 12, y0 = TOP + 20 + Math.max(0, (H - TOP - 64 - S) / 2);
    s += R(x0, y0, S, S, "rgba(243,239,230,.06)") + R(x0, y0, S * a, S, F.a, 'opacity=".38"') + R(x0, y0, S, S * b, F.b, 'opacity=".38"') + R(x0, y0, S * a, S * b, F.gold);
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) s += `<g data-klick="feld:${i + 1},${j + 1}">${R(x0 + S * i / na, y0 + S * j / nb, S / na, S / nb, "rgba(0,0,0,0)")}</g>`;
    for (let i = 0; i <= na; i++) s += L(x0 + S * i / na, y0, x0 + S * i / na, y0 + S, F.kreide, i % na ? 1.2 : 2.5, 'pointer-events="none"');
    for (let j = 0; j <= nb; j++) s += L(x0, y0 + S * j / nb, x0 + S, y0 + S * j / nb, F.kreide, j % nb ? 1.2 : 2.5, 'pointer-events="none"');
    s += L(x0, y0 - 12, x0 + S * a, y0 - 12, F.a, 3) + FR(x0 + S * a / 2, y0 - 34, za, na, 18, F.a);
    s += L(x0 - 12, y0, x0 - 12, y0 + S * b, F.b, 3) + FR(x0 - 40, y0 + S * b / 2, zb, nb, 18, F.b);
    s += T(x0 + S / 2, y0 + S + 28, `${za * zb} von ${na * nb} Feldern sind gelb`, { s: 14, a: "middle", f: F.gold, w: 600 });
    return s + T(x0 + S + 8, y0 + 14, "1 Ganzes", { s: 12, f: F.leise });
  },
  get tipp() { return s3.op === "plus" ? "Stücke antippen · − / +" : "Ein Feld antippen"; },
  klick(k) {
    const [a, b] = k.split(":");
    if (a === "ra" && b) s3.za = +b === s3.za ? +b - 1 : +b; else if (a === "rb" && b) s3.zb = +b === s3.zb ? +b - 1 : +b;
    else if (a === "feld") { const [i, j] = b.split(",").map(Number); s3.za = i; s3.zb = j; }
    else if (k === "rna-") { s3.na = Math.max(1, s3.na - 1); s3.za = Math.min(s3.za, s3.na); } else if (k === "rna+") s3.na = Math.min(8, s3.na + 1);
    else if (k === "rnb-") { s3.nb = Math.max(1, s3.nb - 1); s3.zb = Math.min(s3.zb, s3.nb); } else if (k === "rnb+") s3.nb = Math.min(8, s3.nb + 1);
  },
  werte() {
    const { op, za, na, zb, nb, falsch } = s3, H = kgv(na, nb);
    if (op === "plus") { const sz = za * H / na + zb * H / nb, g = gcd(sz, H) || 1; return [["", "Hauptnenner", H], ["g", "Summe", g > 1 ? `${fr(sz, H)} = ${fr(sz / g, H / g)}` : fr(sz, H)], ["g", "als Dezimalzahl", dezimal(sz, H)], [falsch ? "" : "", "falsch gerechnet", falsch ? fr(za + zb, na + nb) : "–"]]; }
    const p = za * zb, q = na * nb, g = gcd(p, q) || 1;
    return [["a", "Zähler mal Zähler", p], ["b", "Nenner mal Nenner", q], ["g", "Produkt", g > 1 ? `${fr(p, q)} = ${fr(p / g, q / g)}` : fr(p, q)], ["g", "als Dezimalzahl", dezimal(p, q)]];
  },
  szene() {
    const { op, za, na, zb, nb } = s3, a = za / na, b = zb / nb;
    const becher = (cx, top, h, teile) => { let s = `<path d="M${cx - 34} ${top} h68 l-6 ${h} h-56z" fill="#f6f9fb" stroke="#1f2a2c" stroke-width="2.5"/>`, y = top + h; const hw = yy => 31 - 6 * (yy - top) / h; teile.forEach(([v, f]) => { const hh = h * v / 2; s += `<path d="M${cx - hw(y)} ${y} L${cx + hw(y)} ${y} L${cx + hw(y - hh)} ${y - hh} L${cx - hw(y - hh)} ${y - hh}Z" fill="${f}" opacity=".9"/>`; y -= hh; }); for (let i = 1; i <= 2; i++) s += `<line x1="${cx + 18}" y1="${top + h - h * i / 2}" x2="${cx + 34}" y2="${top + h - h * i / 2}" stroke="#1f2a2c" stroke-width="2"/><text x="${cx + 40}" y="${top + h - h * i / 2 + 4}" font-size="11" fill="#1f2a2c">${i} Tasse${i > 1 ? "n" : ""}</text>`; return s; };
    if (op === "plus") return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${becher(96, 22, 104, [[a, "#e8846a"], [b, "#a68ad8"]])}${schild(196, 16, "Rezept", 96)}<text x="244" y="72" text-anchor="middle" font-size="13" fill="#1f2a2c">Mehl:</text><text x="244" y="94" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2a2c">${za}/${na} + ${zb}/${nb} Tasse</text>`),
      satz: `Ein Rezept braucht ${za}/${na} Tasse Mehl und noch einmal ${zb}/${nb} Tasse. Im Messbecher liegen beide Mengen übereinander.` };
    return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${becher(96, 22, 104, [[a * b, "#f2c766"], [b - a * b, "rgba(166,138,216,.35)"]])}${za * 2 === na ? schild(196, 16, "Halbes Rezept", 112) : schild(196, 16, "Teil vom Rezept", 120)}<text x="252" y="76" text-anchor="middle" font-size="13" fill="#1f2a2c">${za}/${na} von ${zb}/${nb} Tasse</text><text x="252" y="98" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2a2c">= ${za * zb}/${na * nb} Tasse</text>`),
      satz: `Du machst ${za === na ? "das ganze" : "nur " + za + "/" + na + " vom"} Rezept. Statt ${zb}/${nb} Tasse brauchst du ${za * zb}/${na * nb} Tasse${a * b < b - 1e-9 ? ": weniger als vorher." : zb === 0 ? ": es war vorher schon nichts." : ": genauso viel wie vorher."}` };
  },
  steuer() {
    const o = [{ seg: [["plus", "A + B"], ["mal", "A · B"]], wert: s3.op, set: v => s3.op = v },
      { regler: "ra", label: "Zähler A", min: 0, max: s3.na, step: 1, wert: s3.za, farbe: "var(--a)", text: s3.za, set: v => s3.za = v },
      { regler: "rna", label: "Nenner A", min: 1, max: 8, step: 1, wert: s3.na, farbe: "var(--a)", text: s3.na, set: v => { s3.na = v; s3.za = Math.min(s3.za, v); } },
      { regler: "rb", label: "Zähler B", min: 0, max: s3.nb, step: 1, wert: s3.zb, farbe: "var(--b)", text: s3.zb, set: v => s3.zb = v },
      { regler: "rnb", label: "Nenner B", min: 1, max: 8, step: 1, wert: s3.nb, farbe: "var(--b)", text: s3.nb, set: v => { s3.nb = v; s3.zb = Math.min(s3.zb, v); } }];
    if (s3.op === "plus") o.push({ knoepfe: [["Falsch gerechnet zeigen", () => s3.falsch = !s3.falsch, s3.falsch]], n: 1 });
    return o;
  }
};

/* ---------- 4. Prozent ---------- */
const euro = v => fmt(v, 2) + " €";
const vProz = {
  id: "proz", name: "Prozent", kl: "Kl. 7–8",
  etikett() {
    const { modus, G, p, v, q } = s4;
    if (modus === "anteil") return `${p} % von ${euro(G)} = <span class="zahl">${euro(G * p / 100)}</span>`;
    if (modus === "aufab") { const g2 = G * (1 + p / 100) * (1 - p / 100); return `+${p} %, dann −${p} %: <span class="zahl">${euro(g2)}</span>`; }
    return `${v} % → ${q} %: <span class="zahl">${q - v >= 0 ? "+" : "−"}${Math.abs(q - v)} Prozentpunkte</span>`;
  },
  erklaer() {
    const { modus, G, p, v, q } = s4;
    if (modus === "anteil") return `<b>Der Grundwert ist 100 %.</b> Der Streifen hat oben Euro, unten Prozent. ${p} % des Streifens sind ${euro(G * p / 100)}: der Prozentwert.`;
    if (modus === "aufab") { const g1 = G * (1 + p / 100), g2 = g1 * (1 - p / 100); return `<b>Der Grundwert wechselt.</b> +${p} % rechnet mit ${euro(G)}, −${p} % aber mit ${euro(g1)}. Darum wird mehr abgezogen als vorher dazukam: Am Ende stehen ${euro(g2)} statt ${euro(G)}.`; }
    return `<b>Prozentpunkte zählen den Abstand, Prozent den Anteil.</b> Von ${v} % auf ${q} % sind es ${Math.abs(q - v)} Prozentpunkte. Gemessen an den alten ${v} % ist das ${v ? (q === v ? "keine Änderung" : (q > v ? "ein Plus" : "ein Minus") + " von " + fmt(Math.abs(q - v) / v * 100, 1) + " %") : "nicht berechenbar"}.`;
  },
  svg(W, H) {
    const { modus, G, p, v, q } = s4; let s = "";
    if (modus === "anteil") {
      const x0 = 40, SW = W - 80, bh = clamp((H - TOP) * .2, 44, 80), y0 = TOP + Math.max(48, (H - TOP - bh) / 2 - 10), step = SW > 520 ? 10 : 25;
      s += R(x0, y0, SW, bh, "rgba(243,239,230,.07)", `rx="6" stroke="${F.schwach}" stroke-width="1.5"`) + R(x0, y0, SW * p / 100, bh, F.a, 'rx="6"');
      for (let k = 0; k <= 100; k += step) { const x = x0 + SW * k / 100; s += L(x, y0 - 8, x, y0 + bh + 8, F.schwach, 1.5) + T(x, y0 - 16, fmt(G * k / 100, 0) + " €", { s: 13, a: "middle", f: F.leise, k: "z" }) + T(x, y0 + bh + 26, k + " %", { s: 13, a: "middle", f: F.leise, k: "z" }); }
      const xp = x0 + SW * p / 100; lay.proz = { x0, SW };
      s += L(xp, y0 - 54, xp, y0 + bh + 54, F.gold, 2.5) + griff(xp, y0 + bh / 2, "p", F.gold) + T(xp, y0 - 60, `W = ${euro(G * p / 100)}`, { s: 18, a: xp > W - 120 ? "end" : xp < 120 ? "start" : "middle", f: F.gold, w: 700, k: "h" }) + T(xp, y0 + bh + 72, `p = ${p} %`, { s: 18, a: xp > W - 100 ? "end" : xp < 100 ? "start" : "middle", f: F.gold, w: 700, k: "h" });
      const wt = `W = ${euro(G * p / 100)}`, wa = xp > W - 120 ? "end" : xp < 120 ? "start" : "middle", wb = wt.length * 10.5, w0 = wa === "end" ? xp - wb : wa === "start" ? xp : xp - wb / 2, w1 = w0 + wb, gt = `G = ${euro(G)}`, gb = gt.length * 8.6;
      if (w1 + 12 < x0 + SW - gb) s += T(x0 + SW, y0 - 60, gt, { s: 15, a: "end", f: F.kreide, w: 600 });
      else if (w0 - 12 > x0 + gb) s += T(x0, y0 - 60, gt, { s: 15, a: "start", f: F.kreide, w: 600 });
      else s += T(x0 + SW, y0 + bh + 100, gt, { s: 15, a: "end", f: F.kreide, w: 600 });
      return s;
    }
    if (modus === "aufab") {
      const g1 = G * (1 + p / 100), g2 = g1 * (1 - p / 100), M = G * 1.98, x0 = 32, SW = W - 64, X = val => x0 + SW * val / M, bh = clamp((H - TOP - 60) / 6, 26, 56), gap = bh * 1.25, y1 = TOP + Math.max(28, (H - TOP - 3 * bh - 2 * gap) / 2);
      const zeile = (y, lab, f) => T(x0, y - 10, lab, { s: 14, f, w: 600 });
      s += zeile(y1, `Start: ${euro(G)}`, F.kreide) + R(x0, y1, X(G) - x0, bh, F.gold, 'rx="5"');
      const y2 = y1 + bh + gap; s += zeile(y2, `+${p} % von ${euro(G)} = +${euro(G * p / 100)}`, F.mint) + R(x0, y2, X(G) - x0, bh, F.gold, 'rx="5" opacity=".55"') + R(X(G), y2, X(g1) - X(G), bh, F.mint, 'rx="5"');
      const y3 = y2 + bh + gap; s += zeile(y3, `−${p} % von ${euro(g1)} = −${euro(g1 - g2)}`, F.a) + R(x0, y3, X(g2) - x0, bh, F.gold, 'rx="5" opacity=".55"') + R(X(g2), y3, X(g1) - X(g2), bh, "none", `rx="5" stroke="${F.a}" stroke-width="2.5" stroke-dasharray="6 4"`);
      lay.aufab = { x0, SW, M }; s += griff(X(g1), y2 + bh / 2, "q", F.mint, 9);
      s += L(X(G), y1 - 4, X(G), y3 + bh + 14, F.kreide, 2, 'stroke-dasharray="4 5"') + T(X(G), y3 + bh + 32, euro(G), { s: 13, a: "middle", f: F.kreide, k: "z" }) + (X(g2) - x0 > euro(g2).length * 8.6 + 14 ? T(X(g2) - 6, y3 + bh / 2 + 6, euro(g2), { s: 15, a: "end", f: "#1b2528", w: 700 }) : T(X(g2) + 8, y3 + bh / 2 + 6, euro(g2), { s: 15, a: "start", f: F.kreide, w: 700, k: "h" }));
      return s;
    }
    const c = clamp(Math.min((W - 120) / 20, (H - TOP - 110) / 10), 8, 28), gw = c * 10, gx1 = W / 2 - gw - 40, gx2 = W / 2 + 40, gy = TOP + 36 + Math.max(0, (H - TOP - 110 - gw) / 2);
    const feld = (x, k, extra, key) => { let t = ""; for (let i = 0; i < 100; i++) { const cx = x + (i % 10 + .5) * c, cy = gy + (Math.floor(i / 10) + .5) * c, r = c * .36; t += `<g data-klick="${key}:${i + 1}">` + R(cx - c / 2, cy - c / 2, c, c, "rgba(0,0,0,0)") + (i < k ? C(cx, cy, r, F.a) : i < k + extra ? C(cx, cy, r, F.gold) : C(cx, cy, r, "none", `stroke="${F.schwach}" stroke-width="1.2"`)) + "</g>"; } return t; };
    s += T(gx1 + gw / 2, gy - 14, `vorher: ${v} von 100`, { s: 15, a: "middle", f: F.a, w: 700 }) + feld(gx1, v, 0, "v");
    s += T(gx2 + gw / 2, gy - 14, `nachher: ${q} von 100`, { s: 15, a: "middle", f: q >= v ? F.gold : F.a, w: 700 }) + feld(gx2, Math.min(v, q), Math.max(0, q - v), "q");
    s += T(W / 2, gy + gw / 2 + 6, "→", { s: 28, a: "middle", f: F.kreide });
    s += T(W / 2, gy + gw + 34, `${q >= v ? "+" : "−"}${Math.abs(q - v)} Punkte von 100, aber ${q >= v ? "+" : "−"}${Math.abs(q - v)} von den alten ${v}: ${v ? (q >= v ? "+" : "−") + fmt(Math.abs(q - v) / v * 100, 1) + " %" : "–"}`, { s: 14, a: "middle", f: F.kreide, w: 600 });
    return s;
  },
  get tipp() { return s4.modus === "pp" ? "Punkte antippen" : "Punkt ziehen"; },
  klick(k) { const [a, b] = k.split(":"); if (a === "v") s4.v = Math.min(60, +b); else if (a === "q") s4.q = +b === s4.q ? +b - 1 : +b; },
  griff(name, x) {
    if (x === undefined) return;
    if (name === "p") s4.p = clamp(Math.round((x - lay.proz.x0) / lay.proz.SW * 20) * 5, 5, 90);
    else { const L0 = lay.aufab, val = (x - L0.x0) / L0.SW * L0.M; s4.p = clamp(Math.round((val / s4.G - 1) * 20) * 5, 5, 90); }
  },
  werte() {
    const { modus, G, p, v, q } = s4;
    if (modus === "anteil") { const g = gcd(p, 100); return [["", "Grundwert G", euro(G)], ["a", "Prozentsatz p", p + " %"], ["g", "Prozentwert W", euro(G * p / 100)], ["", "als Bruch", fr(p / g, 100 / g)]]; }
    if (modus === "aufab") { const g1 = G * (1 + p / 100), g2 = g1 * (1 - p / 100); return [["g", "Start", euro(G)], ["m", `nach +${p} %`, euro(g1)], ["a", `danach −${p} %`, euro(g2)], ["", "Unterschied zum Start", euro(g2 - G)]]; }
    return [["a", "vorher", v + " %"], ["g", "nachher", q + " %"], ["", "Änderung in Prozentpunkten", (q >= v ? "+" : "−") + Math.abs(q - v)], ["", "Änderung in Prozent", v ? (q >= v ? "+" : "−") + fmt(Math.abs(q - v) / v * 100, 1) + " %" : "–"]];
  },
  szene() {
    const { modus, G, p, v, q } = s4, ink = "#1f2a2c";
    const tag = (x, y, t, f = "#fffaf0", strich) => `<g transform="translate(${x} ${y})"><path d="M0 0 h78 l18 18 -18 18 h-78z" fill="${f}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="12" cy="18" r="4" fill="${ink}"/><text x="48" y="24" text-anchor="middle" font-size="15" font-weight="700" fill="${ink}">${t}</text>${strich ? `<line x1="22" y1="26" x2="76" y2="10" stroke="#c0392b" stroke-width="3"/>` : ""}</g>`;
    if (modus === "anteil") return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${tag(24, 52, fmt(G, 0) + " €", undefined, true)}${C(150, 70, 26, "#e0674a")}<text x="150" y="76" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">−${p} %</text>${tag(196, 52, fmt(G * (1 - p / 100), 2) + " €", "#fdeec2")}${schild(24, 12, "Rabatt", 84)}`),
      satz: `Im Schlussverkauf gibt es ${p} % Rabatt auf ${euro(G)}: Du sparst ${euro(G * p / 100)} und zahlst ${euro(G * (1 - p / 100))}.` };
    if (modus === "aufab") { const g1 = G * (1 + p / 100), g2 = g1 * (1 - p / 100), pr = x => Math.abs(x - Math.round(x)) < 1e-9 ? fmt(x, 0) + " €" : euro(x); return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${schild(12, 12, "Preisschild", 104)}${tag(8, 64, pr(G))}${tag(112, 64, pr(g1), "#d8f0e6")}${tag(216, 64, pr(g2), "#fbd9cf")}<text x="52" y="124" text-anchor="middle" font-size="12" fill="${ink}">Januar</text><text x="156" y="124" text-anchor="middle" font-size="12" fill="${ink}">+${p} %</text><text x="260" y="124" text-anchor="middle" font-size="12" fill="${ink}">−${p} %</text>`),
      satz: `Ein Preis steigt um ${p} % und sinkt später um ${p} %. Am Ende kostet es ${euro(g2)}, nicht ${euro(G)}.` }; }
    const bar = (x, val, f, t) => `<rect x="${x}" y="${120 - val * 0.9}" width="56" height="${val * 0.9}" fill="${f}" stroke="${ink}" stroke-width="2"/><text x="${x + 28}" y="${112 - val * 0.9}" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}">${val} %</text><text x="${x + 28}" y="136" text-anchor="middle" font-size="11" fill="${ink}">${t}</text>`;
    return { bild: szene(`<rect width="320" height="140" fill="#efe7d8"/>${schild(12, 12, "Umfrage: mit dem Rad zur Schule", 220)}${bar(150, v, "#e8846a", "2025")}${bar(230, q, "#f2c766", "2026")}<line x1="140" y1="120" x2="300" y2="120" stroke="${ink}" stroke-width="2"/>`),
      satz: q === v ? `Der Anteil der Radfahrer bleibt bei ${v} %: 0 Prozentpunkte, auch bezogen auf die alten ${v} % ändert sich nichts.` : `Der Anteil der Radfahrer ${q > v ? "steigt" : "sinkt"} von ${v} % auf ${q} %: ${Math.abs(q - v)} Prozentpunkte. Bezogen auf die alten ${v} % ist das ${q > v ? "ein Plus" : "ein Minus"} von ${fmt(Math.abs(q - v) / v * 100, 1)} %.` };
  },
  steuer() {
    const o = [{ seg: [["anteil", "Anteil"], ["aufab", "+ dann −"], ["pp", "Punkte"]], wert: s4.modus, set: m => s4.modus = m }];
    if (s4.modus !== "pp") o.push({ regler: "G", label: "Grundwert", min: 20, max: 500, step: 10, wert: s4.G, farbe: "var(--gold)", text: fmt(s4.G, 0) + " €", set: v => s4.G = v },
      { regler: "p", label: "Prozentsatz", min: 5, max: 90, step: 5, wert: s4.p, farbe: "var(--a)", text: s4.p + " %", set: v => s4.p = v });
    else o.push({ regler: "v", label: "vorher", min: 1, max: 60, step: 1, wert: s4.v, farbe: "var(--a)", text: s4.v + " %", set: v => s4.v = v },
      { regler: "q", label: "nachher", min: 0, max: 100, step: 1, wert: s4.q, farbe: "var(--gold)", text: s4.q + " %", set: v => s4.q = v });
    return o;
  }
};

MW.bereich("bruch", {
  name: "Brüche", kl: "Kl. 5–8", lead: "Teile, vergleiche und rechne. Jeder Bruch ist eine Zahl mit einem Platz auf dem Zahlenstrahl.",
  ansichten: [vBruch, vVergl, vRechn, vProz],
  karten: [
    ["Je größer der Nenner, desto größer der Bruch.", "<b>Nein, umgekehrt.</b> Mehr Stücke heißt kleinere Stücke: 1/4 liegt auf dem Strahl links von 1/3.", () => { Object.assign(s2, { za: 1, na: 3, zb: 1, nb: 4, hn: false }); return "vergl"; }],
    ["Ein Bruch besteht aus zwei Zahlen.", "<b>Nein, er ist eine Zahl.</b> 3/4 ist genau ein Punkt auf dem Zahlenstrahl, derselbe wie 0,75.", () => { Object.assign(s1, { z: 3, n: 4, letzte: null }); return "bruch"; }],
    ["2/4 ist kleiner als 1/2.", "<b>Nein, gleich groß.</b> Kürze 2/4: Die Stücke werden größer, die Schokolade bleibt gleich, der Punkt bleibt stehen.", () => { Object.assign(s1, { z: 2, n: 4, letzte: null }); return "bruch"; }],
    ["Ein Drittel ist 0,3.", "<b>Nein.</b> 1/3 = 0,333… ohne Ende (Periode). 0,3 wäre 3/10 und liegt etwas weiter links.", () => { Object.assign(s1, { z: 1, n: 3, letzte: null }); return "bruch"; }],
    ["1/2 + 1/3 = 2/5.", "<b>Nein.</b> Mit gleich großen Stücken: 3/6 + 2/6 = 5/6. 2/5 liegt sogar links von 1/2 – kleiner als ein Summand.", () => { Object.assign(s3, { op: "plus", za: 1, na: 2, zb: 1, nb: 3, falsch: true }); return "rechn"; }],
    ["Multiplizieren macht immer größer.", "<b>Nein.</b> 1/2 von 1/3 ist 1/6. Die gelbe Fläche ist kleiner als beide Faktoren.", () => { Object.assign(s3, { op: "mal", za: 1, na: 2, zb: 1, nb: 3 }); return "rechn"; }],
    ["10 % mehr und danach 10 % weniger ergibt wieder den Anfangswert.", "<b>Nein.</b> Die zweite Änderung rechnet mit dem größeren Wert: aus 200 € werden 220 € und dann 198 €.", () => { Object.assign(s4, { modus: "aufab", G: 200, p: 10 }); return "proz"; }],
    ["Von 10 % auf 15 % sind es 5 Prozent mehr.", "<b>Nein.</b> Es sind 5 Prozentpunkte. Bezogen auf die alten 10 % ist es ein Plus von 50 %.", () => { Object.assign(s4, { modus: "pp", v: 10, q: 15 }); return "proz"; }]
  ]
});
}
