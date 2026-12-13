"use strict";
/* Oberfläche: Bereich → Ansicht → Pult; das Modell zeichnet die gewählte Ansicht */
{
const $ = id => document.getElementById(id);
const B = MW.bereiche, REIHE = ["bruch", "zufall", "geo"];
const z = { bereich: "bruch", ansicht: { bruch: "bruch", zufall: "zufall", geo: "dreieck" } };

// Sprungadresse #bereich/ansicht
function ausAdresse() { const [b, a] = location.hash.slice(1).split("/"); if (!B[b]) return false; z.bereich = b; if (B[b].ansichten.some(v => v.id === a)) z.ansicht[b] = a; return true; }
ausAdresse();
const ansicht = () => B[z.bereich].ansichten.find(v => v.id === z.ansicht[z.bereich]);

/* ---------- Auswahl oben ---------- */
function baueWahl() {
  $("bereiche").innerHTML = REIHE.map(k => `<button type="button" data-b="${k}" aria-pressed="${k === z.bereich}">${B[k].name}<small>${B[k].kl}</small></button>`).join("");
  $("ansichten").innerHTML = B[z.bereich].ansichten.map(v => `<button type="button" data-a="${v.id}" aria-pressed="${v.id === z.ansicht[z.bereich]}">${v.name}<small>${v.kl}</small></button>`).join("");
}
$("bereiche").addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (!b) return; z.bereich = b.dataset.b; baueWahl(); baueKarten(); baueSteuer(); anzeigen(); });
$("ansichten").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; z.ansicht[z.bereich] = b.dataset.a; baueWahl(); baueSteuer(); anzeigen(); });

/* ---------- Pult ---------- */
let spec = [];
function baueSteuer() {
  spec = ansicht().steuer();
  $("steuer").innerHTML = spec.map((g, i) => {
    if (g.seg) return `<div class="seg" role="group" data-g="${i}">${g.seg.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === g.wert}">${l}</button>`).join("")}</div>`;
    if (g.regler) return `<div class="reihe" style="--c:${g.farbe}"><label for="r-${g.regler}">${g.label}</label><input type="range" id="r-${g.regler}" data-g="${i}" min="${g.min}" max="${g.max}" step="${g.step}" value="${g.wert}"><output id="o-${g.regler}">${g.text}</output></div>`;
    return `<div class="knoepfe" style="--n:${g.n || g.knoepfe.length}" data-g="${i}">${g.knoepfe.map(([l, , an, aus], j) => `<button type="button" data-k="${j}"${an === undefined ? "" : ` aria-pressed="${!!an}"`}${aus ? " disabled" : ""}>${l}</button>`).join("")}</div>`;
  }).join("");
  fortschritt();
}
function fortschritt() { $("steuer").querySelectorAll("input[type=range]").forEach(i => i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min) * 100) + "%")); }
// Nach einer Reglerbewegung: Werte, Grenzen und Knopfzustände angleichen, ohne die Regler neu zu bauen
function gleicheAn() {
  const neu = ansicht().steuer();
  if (neu.length !== spec.length || neu.some((g, i) => !!g.regler !== !!spec[i].regler || g.regler !== spec[i].regler)) { baueSteuer(); return; }
  spec = neu;
  spec.forEach((g, i) => {
    if (g.regler) { const inp = $("r-" + g.regler); inp.max = g.max; inp.min = g.min; if (+inp.value !== g.wert) inp.value = g.wert; $("o-" + g.regler).textContent = g.text; }
    else if (g.knoepfe) $("steuer").querySelectorAll(`[data-g="${i}"] button`).forEach((b, j) => { const [, , an, aus] = g.knoepfe[j]; if (an !== undefined) b.setAttribute("aria-pressed", !!an); b.disabled = !!aus; });
  });
  fortschritt();
}
$("steuer").addEventListener("input", e => { const i = e.target.closest("input[type=range]"); if (!i) return; spec[+i.dataset.g].set(+i.value); gleicheAn(); anzeigen(true); });
$("steuer").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const g = spec[+b.closest("[data-g]").dataset.g];
  if (g.seg) g.set(b.dataset.v); else g.knoepfe[+b.dataset.k][1]();
  baueSteuer(); anzeigen();
});

/* ---------- Modell und Anzeigen ---------- */
function anzeigen() {
  const v = ansicht(), bd = B[z.bereich];
  document.body.dataset.bereich = z.bereich;
  $("lead").textContent = bd.lead;
  $("etikett").innerHTML = v.etikett();
  $("erklaer").innerHTML = v.erklaer();
  const sys = $("sys"), r = sys.getBoundingClientRect(), W = Math.max(280, Math.round(r.width)), H = Math.max(200, Math.round(r.height));
  sys.setAttribute("viewBox", `0 0 ${W} ${H}`);
  sys.innerHTML = v.svg(W, H);
  sys.tabIndex = v.ziehen ? 0 : -1;
  $("tipp").textContent = v.tipp || ""; $("tipp").hidden = !v.tipp;
  $("werte").innerHTML = v.werte().map(([k, t, w]) => `<div class="${k}"><dt>${t}</dt><dd>${w}</dd></div>`).join("");
  const sz = v.szene();
  $("szene").innerHTML = sz.bild; $("szene-satz").innerHTML = sz.satz;
  $("grenze").hidden = !sz.grenze; $("grenze").textContent = sz.grenze || "";
  const h = `#${z.bereich}/${v.id}`; if (location.hash !== h) history.replaceState(null, "", h);
}
MW.neuZeichnen = () => { anzeigen(); gleicheAn(); };

/* Anfassen im Modell: Antippen (data-klick), Ziehpunkte (data-griff), Dreiecksecken (ziehen) */
const sys = $("sys");
const punkt = e => { const r = sys.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
let griff = null, ziehtGerade = false;
// Auf Ziehpunkten scrollt der Finger nicht die Seite, überall sonst schon
sys.addEventListener("touchstart", e => { if (e.target.closest("[data-griff],[data-ecke]")) e.preventDefault(); }, { passive: false });
sys.addEventListener("click", e => {
  const k = e.target.closest("[data-klick]"), v = ansicht();
  if (k && v.klick) { v.klick(k.dataset.klick); anzeigen(); gleicheAn(); }
});
sys.addEventListener("pointerdown", e => {
  const v = ansicht(), g = e.target.closest("[data-griff]"), [x, y] = punkt(e);
  if (g && v.griff) { griff = g.dataset.griff; v.griff(griff, undefined, undefined, "start"); }
  else if (v.ziehen && v.ziehen.down(x, y, e.target)) ziehtGerade = true;
  else return;
  try { sys.setPointerCapture(e.pointerId); } catch (_) { /* synthetisch */ }
  e.preventDefault();   // nicht neu zeichnen: sonst verliert der Finger seinen Griff und die Seite scrollt mit
});
sys.addEventListener("pointermove", e => {
  const [x, y] = punkt(e), v = ansicht();
  if (griff) { v.griff(griff, x, y); anzeigen(); gleicheAn(); }
  else if (ziehtGerade && v.ziehen.move(x, y)) anzeigen();
});
const los = () => {
  const v = ansicht();
  if (griff) { v.griff(griff, undefined, undefined, "ende"); griff = null; }
  else if (ziehtGerade) { ziehtGerade = false; v.ziehen.up(); }
  else return;
  anzeigen(); gleicheAn();
};
sys.addEventListener("pointerup", los); sys.addEventListener("pointercancel", los);
sys.addEventListener("keydown", e => { const v = ansicht(); if (v.ziehen && v.ziehen.taste(e.key)) { e.preventDefault(); anzeigen(); } });

/* ---------- Stimmt das? ---------- */
function baueKarten() {
  const bd = B[z.bereich];
  $("pruefen-titel").textContent = `Stimmt das? ${bd.name}`;
  $("karten").innerHTML = bd.karten.map(([q, a], i) => `<div class="karte"><q>${q}</q><p id="l${i}" hidden>${a}</p><button type="button" data-k="${i}">Im Modell prüfen</button></div>`).join("");
}
$("karten").addEventListener("click", e => {
  const b = e.target.closest("[data-k]"); if (!b) return; const i = +b.dataset.k;
  $("l" + i).hidden = false;
  z.ansicht[z.bereich] = B[z.bereich].karten[i][2]();
  baueWahl(); baueSteuer(); anzeigen();
  window.scrollTo({ top: 0, behavior: MW.still ? "auto" : "smooth" });
  const held = $("held"); held.classList.add("blitz"); setTimeout(() => held.classList.remove("blitz"), 1200);
});

baueWahl(); baueKarten(); baueSteuer(); anzeigen();
addEventListener("hashchange", () => { if (ausAdresse()) { baueWahl(); baueKarten(); baueSteuer(); anzeigen(); } });
new ResizeObserver(() => anzeigen()).observe($("held"));
document.fonts?.ready.then(() => anzeigen());
}
