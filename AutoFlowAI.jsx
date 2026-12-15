"use client";
import React, { useState, useEffect } from "react";

/*
  AutoFlow AI — demo-cockpit voor autobedrijven (WinCar + RDW).
  Eén zelfstandig React-component met Tailwind-klassen. Werkt in Next.js (app router, "use client")
  en in de meegeleverde index.html (React + Tailwind via CDN).
  Live: RDW Open Data (m9d7-ebf2 + 8ys7-d773). Gesimuleerd: AI-extractie, RDW-portaal-, ORB- en WinCar-handelingen.
*/

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Semi+Condensed:wght@600;700&family=Barlow+Condensed:wght@600;700&display=swap');
:root{color-scheme:light dark;
--bg:light-dark(#eceff3,#0b0f14);--panel:light-dark(#fff,#141a21);--sub:light-dark(#f5f7f9,#1a212a);
--line:light-dark(#dbe0e7,#27303a);--ink:light-dark(#141920,#e7ebf0);--mut:light-dark(#566170,#9aa5b3);
--navy:#1f45c4;--navy2:#17369e;
--ok:light-dark(#137a3a,#4ade80);--okbg:light-dark(#dcf7e5,#10301d);
--warn:light-dark(#b9420a,#fb9a4b);--warnbg:light-dark(#ffecd6,#3a2510);
--blue:light-dark(#1d4ed8,#9bb8ff);--bluebg:light-dark(#dfe8ff,#172549);
--bad:light-dark(#b42318,#ff8a80)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{margin:0;background:var(--bg);color:var(--ink)}
.af{font:16px/1.5 Barlow,system-ui,sans-serif;background:var(--bg);color:var(--ink);min-height:100vh;overflow-x:clip}
.hd{font-family:'Barlow Semi Condensed',Barlow,sans-serif}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:14px}
.mut{color:var(--mut)}
.top{background:linear-gradient(180deg,#151a21,#1a2230);color:#eef2f7}
.tab{border-radius:10px 10px 0 0;padding:10px 16px 12px;text-align:left;color:#b8c2cf;min-height:44px}
.tab[aria-selected=true]{background:var(--bg);color:var(--ink)}
.tab:focus-visible,.btn:focus-visible,.af input:focus-visible,.seg button:focus-visible{outline:3px solid #7aa2ff;outline-offset:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:10px;font-weight:600;transition:background .15s}
.btn-p{background:var(--navy);color:#fff}.btn-p:hover{background:var(--navy2)}
.btn-g{background:transparent;border:1px solid var(--line);color:var(--ink)}.btn-g:hover{background:var(--sub)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.inp{display:flex;align-items:center;background:var(--sub);border:1.5px solid var(--line);border-radius:9px;min-height:44px}
.inp:focus-within{border-color:var(--navy)}
.inp input{all:unset;flex:1;padding:0 12px;font-size:16px;min-height:42px;width:100%}
.inp .pre{padding-left:12px;color:var(--mut);font-weight:600}
.inp.chk{border-color:var(--warn);background:var(--warnbg)}
.inp.bad{border-color:var(--bad)}
.err{color:var(--bad);font-size:13px}
.bdg{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px;white-space:nowrap}
.b-ok{background:var(--okbg);color:var(--ok)}.b-warn{background:var(--warnbg);color:var(--warn)}
.b-blue{background:var(--bluebg);color:var(--blue)}.b-grey{background:var(--sub);color:var(--mut);border:1px solid var(--line)}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--sub);border:1.5px solid var(--line);border-radius:9px;padding:3px;min-height:44px}
.seg button{border-radius:7px;font-weight:600;color:var(--mut)}
.seg button[aria-pressed=true]{background:var(--panel);color:var(--ink);box-shadow:0 1px 3px #0003}
.plaat{display:flex;border-radius:8px;overflow:hidden;border:2.5px solid #111;background:#f6c300;box-shadow:0 2px 0 #0002}
.plaat .eu{background:#0a3d9c;color:#fff;width:44px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:6px 0;font-weight:700;font-size:15px}
.plaat input{all:unset;flex:1;width:100%;text-align:center;color:#111;font:700 clamp(28px,4.2vw,38px)/1 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:8px 6px}
.plaat input::placeholder{color:#0005}
.drop{border:2px dashed var(--line);border-radius:12px;background:var(--sub);transition:.15s}
.drop.on{border-color:var(--navy);background:var(--bluebg)}
.go{background:linear-gradient(180deg,#2a55e0,#1b3db0);color:#fff;border-radius:14px;min-height:72px;font:700 19px/1.2 'Barlow Semi Condensed',sans-serif;box-shadow:0 6px 18px #1f45c455;width:100%;padding:12px 16px}
.go:disabled{background:var(--sub);color:var(--mut);box-shadow:none;border:1px solid var(--line);cursor:not-allowed}
.stip{width:30px;height:30px;border-radius:99px;display:grid;place-items:center;flex:none;font-weight:700;font-size:14px;border:2px solid var(--line);color:var(--mut);background:var(--panel)}
.stip.act{border-color:var(--navy);color:var(--navy)}
.stip.ok{background:#16a34a;border-color:#16a34a;color:#fff}
.spin{animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
.flash input{animation:fl 1.4s ease-out}@keyframes fl{0%{background:var(--okbg)}100%{background:transparent}}
.pop{animation:pp .35s ease-out}@keyframes pp{from{transform:scale(.6);opacity:0}}
.rise{animation:rs .4s ease-out}@keyframes rs{from{transform:translateY(10px);opacity:0}}
.bar{height:12px;border-radius:99px}
.sheet{background:#fff;color:#1a1d22;border-radius:6px;box-shadow:0 20px 60px #0008;position:relative;overflow:hidden}
.sheet .wm{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font:700 90px/1 'Barlow Condensed';color:#0000000b;transform:rotate(-24deg)}
.sheet table{width:100%;border-collapse:collapse}.sheet td{padding:6px 0;border-bottom:1px solid #e5e7eb;vertical-align:top}
.wcwrap{overflow-x:auto;border-radius:10px}
.wc{min-width:960px;position:relative;background:#eef1f4;color:#1f2933;font:13px/1.35 "Segoe UI",Tahoma,Arial,sans-serif;border:1px solid #8fa1b5;border-radius:8px;overflow:hidden;box-shadow:0 20px 60px #0007}
.wc-title{display:flex;align-items:center;gap:10px;height:34px;padding:0 10px;background:linear-gradient(#3d5a7c,#2c4562);color:#fff}
.wc-logo{width:20px;height:20px;border-radius:4px;background:#f59e0b;color:#2c4562;display:grid;place-items:center;font-weight:800}
.wc-sim{background:#ffffff26;border:1px solid #ffffff55;border-radius:99px;padding:0 8px;font-size:12px}
.wc-menu{display:flex;background:#e3e7ec;border-bottom:1px solid #c8cfd8;padding:3px 6px 0}
.wc-menu span{padding:6px 14px;border:1px solid transparent;border-bottom:0;border-radius:4px 4px 0 0}
.wc-menu span.on{background:#fff;border-color:#c8cfd8;font-weight:600}
.wc-menu span.hov{background:#dbeafe}
.wc-body{display:grid;grid-template-columns:180px minmax(0,1fr);height:500px}
.wc-side{background:#e8ecf1;border-right:1px solid #c8cfd8;padding:8px}
.wc-side-h{font-weight:700;color:#2c4562;margin:2px 4px 6px}
.wc-side-i{padding:5px 8px;border-radius:3px;color:#3e4c59}
.wc-side-i.on{background:#2c4562;color:#fff}
.wc-content{display:flex;flex-direction:column;min-width:0}
.wc-tool{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#fff;border-bottom:1px solid #d5dbe2;min-height:40px}
.wc-tool .wc-f{display:block;margin:0;width:170px}.wc-tool .wc-f label{display:none}
.wc-sep{width:1px;height:22px;background:#d5dbe2;margin:0 6px}
.wc-mut{color:#6b7785}
.wc-btn{border:1px solid #aeb8c4;background:linear-gradient(#fff,#e6ebf0);padding:3px 11px;border-radius:3px;white-space:nowrap}
.wc-btn.on{border-color:#2563eb;background:#dbeafe}
.wc-main{padding:12px;overflow:hidden;flex:1}
.wc-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.wc-pan{background:#fff;border:1px solid #d0d7df;border-radius:4px;padding:10px 12px}
.wc-pan h4{margin:0 0 8px;font-size:13px;color:#2c4562}.wc-pan h4.mt-3{margin-top:14px}
.wc-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:16px}
.wc-breed{grid-column:1/-1}
.wc-f{display:grid;grid-template-columns:118px minmax(0,1fr);align-items:center;gap:6px;margin-bottom:5px}
.wc-f label{color:#52606d}
.wc-in{border:1px solid #b6c0cb;background:#fff;min-height:24px;padding:2px 7px;border-radius:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wc-in.on{border-color:#2563eb;box-shadow:0 0 0 2px #bfdbfe}
.wc-in.on::after{content:"";display:inline-block;width:1px;height:14px;background:#111;margin-left:1px;vertical-align:-2px;animation:wcb 1s steps(1) infinite}
@keyframes wcb{50%{opacity:0}}
.wc-flash{animation:wcf 1.2s ease-out}@keyframes wcf{0%{background:#fde68a}100%{background:transparent}}
.wc-tab{border:1px solid #d0d7df;margin:10px 0}
.wc-tr{display:grid;grid-template-columns:1fr 160px;gap:8px;padding:5px 8px;border-top:1px solid #e5e9ee;min-height:28px}
.wc-tr span:last-child{text-align:right}
.wc-th{background:#eef1f4;font-weight:600;border-top:0}
.wc-tot{max-width:520px;margin-left:auto}
.wc-status{display:flex;justify-content:space-between;padding:4px 10px;background:#e3e7ec;border-top:1px solid #c8cfd8;color:#52606d;font-size:12px}
.wc-toast{position:absolute;right:18px;bottom:40px;background:#166534;color:#fff;padding:9px 14px;border-radius:4px;box-shadow:0 6px 20px #0003;z-index:6}
.wc-cur{position:absolute;left:0;top:0;pointer-events:none;transition-property:transform;transition-timing-function:cubic-bezier(.3,.7,.3,1);z-index:7}
.wc-cur svg{transition:transform .12s}.wc-cur.druk svg{transform:scale(.8)}
.wc-eind{position:absolute;inset:34px 0 0;background:#0b1220a6;display:grid;place-items:center;z-index:8}
.wc-eind-k{background:#fff;color:#141920;border-radius:12px;padding:20px 24px;min-width:320px}
@media (prefers-reduced-motion:reduce){.spin,.flash input,.pop,.rise,.wc-flash,.wc-in.on::after{animation:none}.wc-cur{transition:none}}
`;

/* ---------- hulpfuncties ---------- */
const kaal = (s) => String(s || "").replace(/[^a-z0-9]/gi, "").toUpperCase();
function streepjes(k) {
  k = kaal(k);
  const g = k.match(/[A-Z]+|\d+/g) || [];
  if (g.length === 2) {
    const i = g.findIndex((x) => x.length === 4);
    if (i >= 0) g.splice(i, 1, g[i].slice(0, 2), g[i].slice(2));
  }
  if (g.length === 1 && k.length === 6) return `${k.slice(0, 2)}-${k.slice(2, 4)}-${k.slice(4)}`;
  return g.join("-");
}
const getal = (s) => {
  const x = String(s ?? "").replace(/[^\d,]/g, "").replace(",", ".");
  return x ? parseFloat(x) : NaN;
};
const eur = (n, d = 0) =>
  n == null || isNaN(n) ? "—" : new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const rdwDatum = (s) => (s && String(s).length === 8 ? `${String(s).slice(6)}-${String(s).slice(4, 6)}-${String(s).slice(0, 4)}` : "—");
const rnd = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
const nu = (d) => d.toLocaleDateString("nl-NL", { day: "2-digit", month: "long", year: "numeric" }) + " om " + d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });

function ibanOk(v) {
  const x = String(v || "").replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(x)) return false;
  const r = (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
  let m = 0;
  for (const ch of r) m = (m * 10 + Number(ch)) % 97;
  return m === 1;
}

const CHECKS = {
  kenteken: (v) => kaal(v).length === 6 || "Kenteken heeft 6 tekens",
  meldcode: (v) => /^\d{4}$/.test(v.trim()) || "Laatste 4 cijfers van het chassisnummer",
  km: (v) => (v.trim() !== "" && getal(v) >= 0) || "Kilometerstand invullen",
  prijs: (v) => getal(v) > 0 || "Bedrag invullen",
  naam: (v) => v.trim().split(/\s+/).length >= 2 || "Voor- en achternaam",
  adres: (v) => (/\d/.test(v) && v.trim().length > 4) || "Straat en huisnummer",
  postcode: (v) => /^\d{4}\s?[A-Z]{2}$/i.test(v.trim()) || "Formaat 1234 AB",
  plaats: (v) => v.trim().length > 1 || "Woonplaats invullen",
  rijbewijs: (v) => /^\d{10}$/.test(v.replace(/\s/g, "")) || "10 cijfers",
  iban: (v) => ibanOk(v) || "IBAN klopt niet (controlegetal)",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Ongeldig e-mailadres",
};
const LABELS = { kenteken: "Kenteken", meldcode: "Meldcode", km: "Kilometerstand", prijs: "Prijs", naam: "Naam", adres: "Adres", postcode: "Postcode", plaats: "Woonplaats", rijbewijs: "Rijbewijsnummer", iban: "IBAN", email: "E-mailadres" };
const VELDEN = {
  verkoop: ["kenteken", "meldcode", "km", "prijs", "naam", "adres", "postcode", "plaats", "rijbewijs", "email"],
  inkoop: ["kenteken", "meldcode", "km", "prijs", "naam", "adres", "postcode", "plaats", "iban", "email"],
};

/* ---------- voorbeelddata (fictief) ---------- */
const DEMO = {
  verkoop: {
    voertuig: { merk: "VOLKSWAGEN", model: "GOLF", bouwjaar: "2021", brandstof: "Benzine", apk: "01-03-2027", catalogusprijs: 33130, kleur: "ZWART" },
    dossier: { kenteken: "K-705-SX", meldcode: "4821", km: "48.210", regeling: "marge", prijs: "24.950", naam: "Sanne Kortenhoeven", adres: "Haaksbergerstraat 112", postcode: "7513 EK", plaats: "Enschede", rijbewijs: "5123456789", iban: "", email: "sanne.kortenhoeven@voorbeeld.nl" },
    files: [
      { naam: "Koopcontract_K705SX.pdf", grootte: 65400, soort: "contract" },
      { naam: "Rijbewijs_koper_SPECIMEN.png", grootte: 478927, soort: "id" },
    ],
  },
  inkoop: {
    voertuig: { merk: "TOYOTA", model: "COROLLA", bouwjaar: "2020", brandstof: "Elektriciteit / Benzine", apk: "01-05-2028", catalogusprijs: 42205, kleur: "GROEN" },
    dossier: { kenteken: "H-180-RF", meldcode: "0937", km: "86.540", regeling: "marge", prijs: "17.500", naam: "Henk Oude Luttikhuis", adres: "Grotestraat 45", postcode: "7607 CK", plaats: "Almelo", rijbewijs: "", iban: "NL91 ABNA 0417 1643 00", email: "h.oudeluttikhuis@voorbeeld.nl" },
    files: [
      { naam: "Inkoopcontract_H180RF.pdf", grootte: 67700, soort: "contract" },
      { naam: "Rijbewijs_verkoper_SPECIMEN.png", grootte: 480000, soort: "id" },
    ],
  },
};
const OFFLINE_VLOOT = [
  { merk: "VOLKSWAGEN", model: "POLO", bouwjaar: "2019", brandstof: "Benzine", apk: "21-05-2027", catalogusprijs: 21790 },
  { merk: "KIA", model: "NIRO", bouwjaar: "2022", brandstof: "Benzine / Elektriciteit", apk: "08-11-2027", catalogusprijs: 33495 },
  { merk: "PEUGEOT", model: "308", bouwjaar: "2018", brandstof: "Diesel", apk: "30-01-2027", catalogusprijs: 28950 },
  { merk: "SKODA", model: "OCTAVIA COMBI", bouwjaar: "2020", brandstof: "Benzine", apk: "17-06-2027", catalogusprijs: 32640 },
];

/* Claude-extractie via eigen serverfunctie (sleutel blijft op de server) */
const EXTRACT_URL = (typeof window !== "undefined" && window.AUTOFLOW_EXTRACT_URL) || "/api/extract";
const VOORBEELDBESTANDEN = {
  verkoop: [
    ["voorbeeld-documenten/Koopcontract_K705SX.pdf", "Koopcontract (PDF)"],
    ["voorbeeld-documenten/Rijbewijs_koper_SPECIMEN.png", "Rijbewijs koper (specimen)"],
  ],
  inkoop: [
    ["voorbeeld-documenten/Inkoopcontract_H180RF.pdf", "Inkoopcontract (PDF)"],
    ["voorbeeld-documenten/Rijbewijs_verkoper_SPECIMEN.png", "Rijbewijs verkoper (specimen)"],
  ],
};
const leesBase64 = (f) =>
  new Promise((ok, nok) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] || "");
    r.onerror = () => nok(r.error);
    r.readAsDataURL(f);
  });
async function claudeLeest(modus, files) {
  const bestanden = await Promise.all(files.map(async (f) => ({ naam: f.name, type: f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : ""), data: await leesBase64(f) })));
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 90000);
  try {
    const r = await fetch(EXTRACT_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ modus, bestanden }), signal: ctrl.signal });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.ok) return { ok: false, bereikbaar: !!j, fout: (j && j.fout) || `Server ${r.status}` };
    return j;
  } catch (e) {
    return { ok: false, bereikbaar: false, fout: "AI-extractie niet bereikbaar" };
  } finally {
    clearTimeout(t);
  }
}

const leeg = () => ({
  plaat: "",
  voertuig: null,
  rdw: "idle", // idle | laden | live | offline | voorbeeld | fout
  rdwMsg: "",
  files: [],
  ai: null, // { soort: 'claude' | 'simulatie' | 'fout', tekst, opmerkingen }
  dossier: { kenteken: "", meldcode: "", km: "", regeling: "marge", prijs: "", naam: "", adres: "", postcode: "", plaats: "", rijbewijs: "", iban: "", email: "" },
  bron: {},
  gecontroleerd: false,
  run: { fase: "idle", stap: -1, codes: null, sec: 0 },
});

/* ---------- RDW Open Data (live) met fallback ---------- */
async function haalRdw(k) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 7000);
  try {
    const base = "https://opendata.rdw.nl/resource/";
    const [r1, r2] = await Promise.all([
      fetch(`${base}m9d7-ebf2.json?kenteken=${k}`, { signal: ctrl.signal }),
      fetch(`${base}8ys7-d773.json?kenteken=${k}`, { signal: ctrl.signal }).catch(() => null),
    ]);
    if (!r1.ok) throw new Error("HTTP " + r1.status);
    const a = await r1.json();
    if (!Array.isArray(a) || !a.length) return { status: "nietgevonden" };
    let b = [];
    try { if (r2 && r2.ok) b = await r2.json(); } catch (e) { b = []; }
    const v = a[0];
    return {
      status: "live",
      v: {
        merk: v.merk || "—",
        model: v.handelsbenaming || "—",
        bouwjaar: v.datum_eerste_toelating ? String(v.datum_eerste_toelating).slice(0, 4) : "—",
        brandstof: [...new Set((b || []).map((x) => x.brandstof_omschrijving).filter(Boolean))].join(" / ") || "—",
        apk: rdwDatum(v.vervaldatum_apk),
        catalogusprijs: v.catalogusprijs ? Number(v.catalogusprijs) : null,
        kleur: v.eerste_kleur || "",
      },
    };
  } catch (e) {
    const demo = Object.values(DEMO).find((d) => kaal(d.dossier.kenteken) === k);
    const h = [...k].reduce((s, c) => s + c.charCodeAt(0), 0);
    return { status: "offline", v: demo ? demo.voertuig : OFFLINE_VLOOT[h % OFFLINE_VLOOT.length] };
  } finally {
    clearTimeout(t);
  }
}

/* ---------- stappen ---------- */
const kort = (n) => (n || "").split(" ")[0] || "klant";
const STAPPEN = {
  verkoop: [
    { bron: "RDW Portaal", tekst: "Voertuig tenaamstellen op naam koper & tenaamstellingscode ophalen…", klaar: (d, c) => `Tenaamgesteld op ${d.naam} · code ${c.tn}` },
    { bron: "RDW / ORB", tekst: "Afmelden uit bedrijfsvoorraad & garagedekking stopzetten…", klaar: (d) => `${d.kenteken} uit voorraad · garagedekking beëindigd` },
    { bron: "WinCar DMS", tekst: "Klantkaart bijwerken & verkoopfactuur (incl. BTW/Marge-berekening) klaarzetten…", klaar: (d, c) => `Factuur ${c.fact} · ${eur(getal(d.prijs))} · ${d.regeling === "btw" ? "incl. 21% BTW" : "margeregeling"}` },
    { bron: "E-mail / Dossier", tekst: "Tenaamstellingsverslag en factuur opslaan in digitaal autodossier.", klaar: (d) => `2 documenten opgeslagen · klaar voor ${d.email}` },
  ],
  inkoop: [
    { bron: "RDW Portaal", tekst: "Voertuig opnemen in bedrijfsvoorraad & vrijwaringsbewijs genereren…", klaar: (d, c) => `${d.kenteken} in voorraad · vrijwaring ${c.vw}` },
    { bron: "RDW / ORB", tekst: "Aanmelden voor Online Registratie Bedrijfsvoorraad…", klaar: () => `Aangemeld in ORB · garagedekking actief` },
    { bron: "WinCar DMS", tekst: "Nieuwe autokaart aanmaken & inkoopfactuur boeken…", klaar: (d, c) => `Autokaart ${c.kaart} · inkoopfactuur ${c.fact} · ${eur(getal(d.prijs))}` },
    { bron: "E-mail / Dossier", tekst: "Vrijwaring klaarzetten om te mailen/printen voor vorige eigenaar.", klaar: (d) => `Vrijwaring klaar voor ${kort(d.naam)} · ${d.email}` },
  ],
};

const MODI = {
  verkoop: { tab: "Verkoop & Aflevering", sub: "Tenaamstellen · afmelden voorraad · verkoopfactuur", prijs: "Verkoopprijs", klant: "Koper", docs: "Koopcontract (PDF) + rijbewijs koper", knop: "Bekijk PDF-dossier" },
  inkoop: { tab: "Inkoop & Inruil", sub: "Opnemen voorraad · vrijwaring · autokaart WinCar", prijs: "Inkoopprijs", klant: "Verkoper (vorige eigenaar)", docs: "Inkoop-/inruilcontract (PDF) + legitimatie of KvK-uittreksel", knop: "Bekijk vrijwaringsbewijs" },
};

function soortVan(naam) {
  const n = naam.toLowerCase();
  if (/kvk|kamer/.test(n)) return "kvk";
  if (/rijbewijs|legitim|paspoort|\bid\b|id_|identiteit/.test(n) || /\.(jpe?g|png|heic|webp)$/.test(n)) return "id";
  return "contract";
}
const velden_per_soort = (soort, modus) =>
  ({
    contract: ["kenteken", "meldcode", "km", "prijs", "naam", "email", ...(modus === "inkoop" ? ["iban"] : [])],
    id: ["naam", "adres", "postcode", "plaats", ...(modus === "verkoop" ? ["rijbewijs"] : [])],
    kvk: ["naam", "adres", "postcode", "plaats"],
  }[soort]);
const SOORTNAAM = { contract: "Koopcontract", id: "Legitimatie", kvk: "KvK-uittreksel" };

/* ---------- iconen ---------- */
const I = {
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  up: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" /></>,
  file: <><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5" /></>,
  bolt: <path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  doc: <><path d="M7 3h7l5 5v13H7z" /><path d="M10 12h6M10 16h6" /></>,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  db: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3" /></>,
};
const Ico = ({ n, s = 20, w = 2, className = "" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{I[n]}</svg>
);
const Spinner = ({ s = 18 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" className="spin" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><path d="M21 12a9 9 0 00-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
);

function Bron({ b }) {
  if (!b) return null;
  const m = { RDW: ["b-blue", "RDW"], AI: ["b-ok", "AI-extractie"], check: ["b-warn", "Controleer"], hand: ["b-grey", "Aangepast"], ok: ["b-ok", "Gecontroleerd"] }[b];
  return m ? <span className={`bdg ${m[0]}`}>{m[1]}</span> : null;
}

function Veld({ id, label, waarde, zet, bron, fout, breed, pre, inputMode, uit, plh }) {
  const toon = fout && waarde;
  return (
    <div className={breed ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1 min-h-[22px] text-[13px] font-semibold mut">
        {label}
        <Bron b={bron} />
      </label>
      <div className={`inp ${bron === "check" ? "chk" : ""} ${toon ? "bad" : ""}`}>
        {pre && <span className="pre">{pre}</span>}
        <input id={id} value={waarde} placeholder={plh} onChange={(e) => zet(e.target.value)} inputMode={inputMode} disabled={uit} aria-invalid={!!toon} autoComplete="off" />
      </div>
      {toon ? <div className="err mt-1">{fout}</div> : null}
    </div>
  );
}

/* ---------- hoofdcomponent ---------- */
export default function AutoFlowAI() {
  const [modus, setModus] = useState("verkoop");
  const [st, setSt] = useState({ verkoop: leeg(), inkoop: leeg() });
  const [bespaard, setBespaard] = useState(0);
  const [doc, setDoc] = useState(false);
  const [wincar, setWincar] = useState(false);
  const [flash, setFlash] = useState(0);
  const [sleep, setSleep] = useState(false);
  const [gekopieerd, setGekopieerd] = useState(false);

  const s = st[modus];
  const M = MODI[modus];
  const d = s.dossier;
  const zet = (m, f) => setSt((p) => ({ ...p, [m]: { ...p[m], ...(typeof f === "function" ? f(p[m]) : f) } }));
  const bezig = s.run.fase === "verbinden" || s.run.fase === "bezig";

  useEffect(() => {
    const k = (e) => e.key === "Escape" && setDoc(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const veldZet = (k) => (v) =>
    zet(modus, (x) => ({
      dossier: { ...x.dossier, [k]: v },
      bron: { ...x.bron, [k]: x.bron[k] ? "hand" : x.bron[k] },
      gecontroleerd: false,
      run: x.run.fase === "klaar" ? leeg().run : x.run,
    }));

  const fouten = {};
  VELDEN[modus].forEach((k) => {
    const r = CHECKS[k](d[k] || "");
    if (r !== true) fouten[k] = r;
  });
  const open = VELDEN[modus].filter((k) => fouten[k]);
  const teControleren = Object.entries(s.bron).filter(([, b]) => b === "check").map(([k]) => k);
  const klaarVoorStart = open.length === 0 && s.gecontroleerd && !bezig && s.run.fase !== "klaar";

  /* acties */
  const laadDemo = () => {
    const p = DEMO[modus];
    const b = {};
    VELDEN[modus].forEach((k) => (b[k] = "AI"));
    b.kenteken = "RDW";
    b.meldcode = "check";
    zet(modus, {
      ...leeg(),
      plaat: kaal(p.dossier.kenteken),
      voertuig: p.voertuig,
      rdw: "voorbeeld",
      dossier: { ...p.dossier },
      bron: b,
      files: p.files.map((f, i) => ({ ...f, id: `demo${i}`, status: "klaar", velden: velden_per_soort(f.soort, modus).length })),
    });
    setFlash((f) => f + 1);
  };

  const haal = async (m = modus, kenteken) => {
    const k = kaal(kenteken ?? st[m].plaat);
    if (k.length !== 6) return zet(m, { rdw: "fout", rdwMsg: "Een Nederlands kenteken heeft 6 letters/cijfers." });
    zet(m, { rdw: "laden", rdwMsg: "" });
    const r = await haalRdw(k);
    if (r.status === "nietgevonden") return zet(m, { rdw: "fout", voertuig: null, rdwMsg: `Kenteken ${streepjes(k)} staat niet in het RDW-register.` });
    zet(m, (x) => ({ rdw: r.status, voertuig: r.v, plaat: k, dossier: { ...x.dossier, kenteken: streepjes(k) }, bron: { ...x.bron, kenteken: "RDW" }, gecontroleerd: false }));
  };

  const bestanden = async (lijst) => {
    const m = modus;
    const echt = [...lijst].slice(0, 4);
    const nieuw = echt.map((f, i) => ({ id: `${Date.now()}-${i}`, naam: f.name, grootte: f.size, soort: soortVan(f.name), status: "lezen" }));
    if (!nieuw.length) return;
    zet(m, (x) => ({ files: [...x.files.filter((f) => f.status !== "fout"), ...nieuw], ai: null }));

    const r = await claudeLeest(m, echt);
    if (r.ok) {
      const twijfel = new Set(r.twijfel || []);
      let kenteken = "";
      zet(m, (x) => {
        const dd = { ...x.dossier };
        const bb = { ...x.bron };
        Object.entries(r.dossier || {}).forEach(([k, w]) => {
          if (!w || !(k in dd) || x.bron[k] === "hand") return;
          if (k === "regeling" && !["btw", "marge"].includes(w)) return;
          dd[k] = k === "kenteken" ? streepjes(w) : w;
          bb[k] = twijfel.has(k) ? "check" : "AI";
        });
        kenteken = kaal(dd.kenteken);
        const gevonden = Object.values(r.dossier || {}).filter(Boolean).length;
        return {
          dossier: dd,
          bron: bb,
          plaat: kenteken || x.plaat,
          gecontroleerd: false,
          ai: { soort: "claude", tekst: `Claude las ${nieuw.length} document${nieuw.length > 1 ? "en" : ""} · ${gevonden} velden gevonden`, opmerkingen: (r.opmerkingen || []).slice(0, 3) },
          files: x.files.map((f) => {
            const i = nieuw.findIndex((n) => n.id === f.id);
            if (i < 0) return f;
            const doc = (r.documenten || [])[i];
            return { ...f, status: "klaar", soort: doc && SOORTNAAM[doc.soort] ? doc.soort : f.soort };
          }),
        };
      });
      setFlash((f) => f + 1);
      await wacht(50);
      if (kenteken.length === 6) haal(m, kenteken);
      return;
    }

    if (r.bereikbaar) {
      // server bereikbaar maar fout (bv. geen API-sleutel): eerlijk melden, niets invullen
      zet(m, (x) => ({ ai: { soort: "fout", tekst: r.fout }, files: x.files.map((f) => (nieuw.some((n) => n.id === f.id) ? { ...f, status: "fout" } : f)) }));
      return;
    }

    // geen extractieserver (bv. statische hosting): simulatie met voorbeeldprofiel, duidelijk gelabeld
    await wacht(900);
    {
      zet(m, (x) => {
        const prof = DEMO[m].dossier;
        const dd = { ...x.dossier };
        const bb = { ...x.bron };
        nieuw.forEach((n) =>
          velden_per_soort(n.soort, m).forEach((k) => {
            if (!dd[k]) {
              dd[k] = prof[k];
              bb[k] = k === "meldcode" ? "check" : "AI";
            }
          })
        );
        const plaat = x.plaat || kaal(dd.kenteken);
        return {
          dossier: dd,
          bron: bb,
          plaat,
          gecontroleerd: false,
          ai: { soort: "simulatie", tekst: "AI-extractie niet beschikbaar op deze hosting · voorbeeldgegevens ingevuld" },
          files: x.files.map((f) => (nieuw.some((n) => n.id === f.id) ? { ...f, status: "sim" } : f)),
        };
      });
      setFlash((f) => f + 1);
    }
  };

  const controleer = (v) =>
    zet(modus, (x) => ({
      gecontroleerd: v,
      bron: v ? Object.fromEntries(Object.entries(x.bron).map(([k, b]) => [k, b === "check" ? "ok" : b])) : x.bron,
    }));

  const start = async () => {
    const m = modus;
    const t0 = Date.now();
    const jr = new Date().getFullYear();
    const codes = {
      tn: `${rnd(4)} ${rnd(3)} ${rnd(3)}`,
      fact: `${m === "verkoop" ? "VF" : "IF"}-${jr}-${rnd(4)}`,
      vw: `${rnd(3)}-${rnd(3)}-${rnd(3)}`,
      kaart: `WC-${rnd(5)}`,
      tijd: nu(new Date()),
    };
    zet(m, { run: { fase: "verbinden", stap: -1, codes, sec: 0 } });
    await wacht(800);
    for (let i = 0; i < 4; i++) {
      zet(m, (x) => ({ run: { ...x.run, fase: "bezig", stap: i } }));
      await wacht(800);
    }
    zet(m, (x) => ({ run: { ...x.run, fase: "klaar", stap: 4, sec: Math.max(1, Math.round((Date.now() - t0) / 1000)) } }));
    setBespaard((b) => b + 25);
  };

  const kopieer = async (tekst) => {
    try {
      await navigator.clipboard.writeText(tekst);
      setGekopieerd(true);
      setTimeout(() => setGekopieerd(false), 1800);
    } catch (e) {
      setGekopieerd(false);
    }
  };

  const prijs = getal(d.prijs);
  const v = s.voertuig;
  const RDWBADGE = {
    live: ["b-ok", "Live RDW Open Data"],
    offline: ["b-warn", "RDW niet bereikbaar · offline voorbeeldgegevens"],
    voorbeeld: ["b-blue", "Voorbeeld-dossier"],
  }[s.rdw];

  return (
    <div className="af">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ---------- bovenbalk ---------- */}
      <header className="top">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: "linear-gradient(135deg,#2a55e0,#16a34a)" }}>
                <Ico n="bolt" s={24} w={2.2} />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-[#9fb0c6]">AutoFlow AI</div>
                <h1 className="hd text-[clamp(22px,3vw,32px)] leading-[1.05] font-bold m-0">Carai — WinCar &amp; RDW Automatisering</h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-[14px] text-[#c9d3df]">
                <Ico n="clock" s={18} />
                {bespaard > 0 ? (
                  <span>
                    Bespaard deze demo: <b className="text-[#4ade80]">{bespaard} min</b>
                  </span>
                ) : (
                  <span>4 uur overtikwerk per dag → 1 controle-moment</span>
                )}
              </div>
              <button className="btn" style={{ background: "#f6c300", color: "#111" }} onClick={laadDemo} disabled={bezig}>
                <Ico n="db" s={18} /> Laad voorbeeld-dossier (Dummy data)
              </button>
            </div>
          </div>
          <div role="tablist" aria-label="Modus" className="flex gap-1 mt-4 overflow-x-auto">
            {Object.entries(MODI).map(([k, m]) => (
              <button key={k} role="tab" id={`tab-${k}`} aria-selected={modus === k} className="tab" onClick={() => setModus(k)}>
                <div className="hd font-bold text-[17px] flex items-center gap-2">
                  {m.tab}
                  {st[k].run.fase === "klaar" && <span className="bdg b-ok">Verwerkt</span>}
                </div>
                <div className="text-[13px] opacity-80 whitespace-nowrap">{m.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ---------- drie kolommen ---------- */}
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] items-start">
        {/* links: input */}
        <section className="panel p-4 sm:p-5 grid gap-5" aria-labelledby="h-input">
          <div>
            <div className="text-[13px] font-semibold mut">Stap 1 · Input</div>
            <h2 id="h-input" className="hd text-[22px] font-bold m-0 leading-tight">Documenten &amp; RDW-data</h2>
          </div>

          <label
            htmlFor="upload"
            className={`drop ${sleep ? "on" : ""} p-5 text-center cursor-pointer block`}
            onDragOver={(e) => { e.preventDefault(); setSleep(true); }}
            onDragLeave={() => setSleep(false)}
            onDrop={(e) => { e.preventDefault(); setSleep(false); bestanden(e.dataTransfer.files); }}
          >
            <div className="mx-auto w-12 h-12 rounded-full grid place-items-center mb-2" style={{ background: "var(--bluebg)", color: "var(--blue)" }}>
              <Ico n="up" s={24} />
            </div>
            <div className="font-semibold">Sleep documenten hierheen of klik om te kiezen</div>
            <div className="text-[13px] mut mt-1">{M.docs}</div>
            <input id="upload" type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => { bestanden(e.target.files); e.target.value = ""; }} />
          </label>

          {s.files.length > 0 && (
            <ul className="grid gap-2 m-0 p-0 list-none">
              {s.files.map((f) => (
                <li key={f.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-[var(--line)] bg-[var(--sub)] rise">
                  <span className="mut"><Ico n="file" /></span>
                  <div className="flex-1">
                    <div className="font-semibold text-[14px] truncate">{f.naam}</div>
                    <div className="text-[13px] mut">
                      {SOORTNAAM[f.soort]} · {Math.max(1, Math.round(f.grootte / 1024))} kB
                    </div>
                  </div>
                  {f.status === "lezen" ? (
                    <span className="bdg b-blue"><Spinner s={12} /> Claude leest…</span>
                  ) : f.status === "sim" ? (
                    <span className="bdg b-warn">Simulatie</span>
                  ) : f.status === "fout" ? (
                    <span className="bdg b-warn">Niet gelezen</span>
                  ) : (
                    <span className="bdg b-ok"><Ico n="check" s={12} w={3} /> {f.velden ? `${f.velden} velden` : "Gelezen"}</span>
                  )}
                </li>
              ))}
            </ul>
          )}

          {s.ai && (
            <div className={`rounded-xl p-3 text-[14px] rise ${s.ai.soort === "claude" ? "b-ok" : "b-warn"}`}>
              <div className="font-semibold">{s.ai.tekst}</div>
              {s.ai.opmerkingen && s.ai.opmerkingen.length > 0 && (
                <ul className="m-0 mt-1 pl-5 text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                  {s.ai.opmerkingen.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
              )}
            </div>
          )}

          <div className="text-[13px] mut -mt-2">
            Voorbeeldbestanden:{" "}
            {VOORBEELDBESTANDEN[modus].map(([href, label], i) => (
              <span key={href}>{i ? " · " : ""}<a href={href} target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--blue)" }}>{label}</a></span>
            ))}
          </div>

          <div>
            <label htmlFor="plaat" className="block font-semibold mb-2">Live kenteken-zoeker</label>
            <div className="plaat">
              <div className="eu" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 22 22" className="mb-auto mt-0.5">
                  {Array.from({ length: 12 }, (_, i) => (
                    <circle key={i} cx={11 + 8 * Math.cos((i * Math.PI) / 6)} cy={11 + 8 * Math.sin((i * Math.PI) / 6)} r="1.3" fill="#ffd200" />
                  ))}
                </svg>
                NL
              </div>
              <input
                id="plaat"
                value={s.plaat.length === 6 ? streepjes(s.plaat) : s.plaat}
                onChange={(e) => zet(modus, { plaat: kaal(e.target.value).slice(0, 6) })}
                onKeyDown={(e) => e.key === "Enter" && haal()}
                placeholder="XX-999-X"
                aria-label="Kenteken"
                autoComplete="off"
              />
            </div>
            <button className="btn btn-p w-full mt-3" onClick={() => haal()} disabled={s.rdw === "laden"}>
              {s.rdw === "laden" ? <Spinner /> : <Ico n="db" s={18} />} Haal RDW-data op
            </button>
            {s.rdw === "fout" && <div className="err mt-2">{s.rdwMsg}</div>}
          </div>

          {v && (
            <div className="rounded-xl border border-[var(--line)] overflow-hidden rise">
              <div className="px-4 py-3 bg-[var(--sub)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="hd font-bold text-[19px] leading-tight">{v.merk} {v.model}</div>
                  <div className="text-[13px] mut">{streepjes(s.plaat)}{v.kleur ? ` · ${v.kleur.toLowerCase()}` : ""}</div>
                </div>
                {RDWBADGE && <span className={`bdg ${RDWBADGE[0]}`}>{RDWBADGE[1]}</span>}
              </div>
              <dl className="grid grid-cols-2 m-0">
                {[
                  ["Merk", v.merk],
                  ["Handelsbenaming", v.model],
                  ["Bouwjaar", v.bouwjaar],
                  ["Brandstof", v.brandstof],
                  ["Vervaldatum APK", v.apk],
                  ["Catalogusprijs", eur(v.catalogusprijs)],
                ].map(([k, w]) => (
                  <div key={k} className="px-4 py-2.5 border-t border-[var(--line)] odd:border-r">
                    <dt className="text-[13px] mut">{k}</dt>
                    <dd className="m-0 font-semibold">{w}</dd>
                  </div>
                ))}
              </dl>
              {s.rdw === "offline" && (
                <div className="px-4 py-2.5 text-[13px] b-warn">
                  De RDW-server is vanuit deze omgeving niet bereikbaar (CORS/sandbox). Lokaal of op uw eigen domein komt hier de echte registratie.
                </div>
              )}
            </div>
          )}
        </section>

        {/* midden: dossier */}
        <section className="panel p-4 sm:p-5" aria-labelledby="h-dossier">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
            <div>
              <div className="text-[13px] font-semibold mut">Stap 2 · Controle</div>
              <h2 id="h-dossier" className="hd text-[22px] font-bold m-0 leading-tight">Gecontroleerd dossier</h2>
            </div>
            <span className={`bdg ${open.length ? "b-warn" : "b-ok"}`}>
              {VELDEN[modus].length - open.length}/{VELDEN[modus].length} velden compleet
            </span>
          </div>

          <div key={flash} className={flash ? "flash" : ""}>
            <h3 className="text-[15px] font-bold m-0 mb-2">Voertuig</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <Veld id="f-kenteken" label="Kenteken" waarde={d.kenteken} zet={veldZet("kenteken")} bron={s.bron.kenteken} fout={fouten.kenteken} uit={bezig} plh="XX-999-X" />
              <Veld id="f-meldcode" label="Meldcode (4 cijfers)" waarde={d.meldcode} zet={(x) => veldZet("meldcode")(x.replace(/\D/g, "").slice(0, 4))} bron={s.bron.meldcode} fout={fouten.meldcode} inputMode="numeric" uit={bezig} plh="0000" />
              <Veld id="f-km" label="Kilometerstand" waarde={d.km} zet={veldZet("km")} bron={s.bron.km} fout={fouten.km} inputMode="numeric" uit={bezig} plh="0" />
              <div>
                <div className="mb-1 min-h-[22px] text-[13px] font-semibold mut">BTW- of marge-auto</div>
                <div className="seg" role="group" aria-label="BTW- of marge-auto">
                  {[["btw", "BTW-auto"], ["marge", "Marge-auto"]].map(([k, l]) => (
                    <button key={k} id={`f-regeling-${k}`} aria-pressed={d.regeling === k} disabled={bezig} onClick={() => veldZet("regeling")(k)}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <Veld id="f-prijs" label={`${M.prijs} (€)`} waarde={d.prijs} zet={veldZet("prijs")} bron={s.bron.prijs} fout={fouten.prijs} pre="€" inputMode="decimal" uit={bezig} plh="0" />
                {prijs > 0 && (
                  <div className="mt-2 text-[13px] mut flex flex-wrap gap-x-4 gap-y-1">
                    {d.regeling === "btw" ? (
                      <>
                        <span>Excl. BTW <b className="text-[var(--ink)]">{eur(prijs / 1.21, 2)}</b></span>
                        <span>21% BTW <b className="text-[var(--ink)]">{eur(prijs - prijs / 1.21, 2)}</b></span>
                        <span>Incl. BTW <b className="text-[var(--ink)]">{eur(prijs, 2)}</b></span>
                      </>
                    ) : (
                      <span>Margeregeling: geen BTW op de factuur · {eur(prijs, 2)}</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <h3 className="text-[15px] font-bold m-0 mt-5 mb-2">Klantgegevens · {M.klant}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <Veld id="f-naam" breed label="Volledige naam" waarde={d.naam} zet={veldZet("naam")} bron={s.bron.naam} fout={fouten.naam} uit={bezig} />
              <Veld id="f-adres" breed label="Adres" waarde={d.adres} zet={veldZet("adres")} bron={s.bron.adres} fout={fouten.adres} uit={bezig} />
              <Veld id="f-postcode" label="Postcode" waarde={d.postcode} zet={veldZet("postcode")} bron={s.bron.postcode} fout={fouten.postcode} uit={bezig} plh="1234 AB" />
              <Veld id="f-plaats" label="Woonplaats" waarde={d.plaats} zet={veldZet("plaats")} bron={s.bron.plaats} fout={fouten.plaats} uit={bezig} />
              {modus === "verkoop" ? (
                <Veld id="f-rijbewijs" label="Rijbewijsnummer" waarde={d.rijbewijs} zet={veldZet("rijbewijs")} bron={s.bron.rijbewijs} fout={fouten.rijbewijs} inputMode="numeric" uit={bezig} />
              ) : (
                <Veld id="f-iban" label="IBAN (uitbetaling)" waarde={d.iban} zet={veldZet("iban")} bron={s.bron.iban} fout={fouten.iban} uit={bezig} plh="NL00 BANK 0000 0000 00" />
              )}
              <Veld id="f-email" label="E-mailadres" waarde={d.email} zet={veldZet("email")} bron={s.bron.email} fout={fouten.email} inputMode="email" uit={bezig} />
            </div>
          </div>

          <label htmlFor="gecontroleerd" className={`mt-5 flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${s.gecontroleerd ? "border-[var(--ok)] bg-[var(--okbg)]" : "border-[var(--line)] bg-[var(--sub)]"}`}>
            <input id="gecontroleerd" type="checkbox" className="mt-1 w-5 h-5 accent-[#16a34a]" checked={s.gecontroleerd} disabled={open.length > 0 || bezig} onChange={(e) => controleer(e.target.checked)} />
            <span>
              <b>Ik heb het dossier gecontroleerd</b>
              <span className="block text-[13px] mut">
                {open.length
                  ? `Nog aanvullen: ${open.map((k) => (k === "prijs" ? M.prijs : LABELS[k])).join(", ")}`
                  : teControleren.length
                  ? `Let op: ${teControleren.map((k) => LABELS[k]).join(", ")} met lage AI-zekerheid — even naast het contract leggen.`
                  : "Het enige handmatige moment in het hele proces."}
              </span>
            </span>
          </label>
        </section>

        {/* rechts: uitvoering */}
        <section className="panel p-4 sm:p-5 grid gap-4" aria-labelledby="h-run">
          <div>
            <div className="text-[13px] font-semibold mut">Stap 3 · Uitvoering</div>
            <h2 id="h-run" className="hd text-[22px] font-bold m-0 leading-tight">Automatische verwerking</h2>
          </div>

          <button className="go flex items-center justify-center gap-3" onClick={start} disabled={!klaarVoorStart}>
            {bezig ? <Spinner s={24} /> : s.run.fase === "klaar" ? <Ico n="check" s={24} w={3} /> : <Ico n="bolt" s={24} />}
            {bezig ? "Bezig met verwerken…" : s.run.fase === "klaar" ? "Dossier verwerkt" : "Start Automatische Verwerking (WinCar + RDW)"}
          </button>
          {!klaarVoorStart && s.run.fase === "idle" && (
            <div className="text-[13px] mut -mt-2 text-center">{open.length ? "Vul eerst het dossier aan." : "Vink eerst de controle af in het dossier."}</div>
          )}

          <div className="h-1.5 rounded-full bg-[var(--sub)] overflow-hidden" aria-hidden="true">
            <div className="h-full bg-[#16a34a] transition-all duration-700" style={{ width: `${s.run.fase === "klaar" ? 100 : s.run.fase === "bezig" ? (s.run.stap / 4) * 100 + 12 : s.run.fase === "verbinden" ? 5 : 0}%` }} />
          </div>
          {s.run.fase === "verbinden" && (
            <div className="flex items-center gap-2 text-[14px] text-[var(--blue)]"><Spinner s={14} /> Sessie openen: RDW-portaal (eHerkenning) &amp; WinCar…</div>
          )}

          <ol className="grid gap-3 m-0 p-0 list-none" aria-live="polite">
            {STAPPEN[modus].map((stap, i) => {
              const klaar = s.run.fase === "klaar" || (s.run.fase === "bezig" && i < s.run.stap);
              const actief = s.run.fase === "bezig" && i === s.run.stap;
              return (
                <li key={i} className={`flex gap-3 p-3 rounded-xl border ${actief ? "border-[var(--navy)] bg-[var(--bluebg)]" : klaar ? "border-[var(--line)] bg-[var(--okbg)]" : "border-[var(--line)]"}`}>
                  <span className={`stip ${klaar ? "ok pop" : actief ? "act" : ""}`}>
                    {klaar ? <Ico n="check" s={16} w={3} /> : actief ? <Spinner s={16} /> : i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="text-[13px] font-bold" style={{ color: klaar ? "var(--ok)" : actief ? "var(--blue)" : "var(--mut)" }}>[{stap.bron}]</div>
                    <div className={`text-[15px] leading-snug ${!klaar && !actief ? "mut" : ""}`}>{stap.tekst}</div>
                    {klaar && s.run.codes && <div className="text-[13px] mut mt-1 rise">{stap.klaar(d, s.run.codes)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>

          {s.run.fase === "klaar" && (
            <div className="rounded-2xl p-4 sm:p-5 rise" style={{ background: "linear-gradient(160deg,#0f5132,#14532d)", color: "#ecfdf3" }}>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full grid place-items-center bg-[#22c55e] text-white pop"><Ico n="check" s={22} w={3} /></span>
                <div className="hd text-[21px] font-bold leading-tight">
                  Dossier verwerkt in {s.run.sec} seconden
                  <div className="text-[15px] font-semibold text-[#86efac]">Bespaarde tijd: ~25 minuten</div>
                </div>
              </div>
              <div className="mt-4 grid gap-2 text-[13px]">
                <div>
                  <div className="flex justify-between"><span>Handmatig overtikken (WinCar + RDW-portaal)</span><b>~25 min</b></div>
                  <div className="bar mt-1" style={{ background: "#fb923c", width: "100%" }} />
                </div>
                <div>
                  <div className="flex justify-between"><span>AutoFlow AI + jouw controle</span><b>{s.run.sec} s + ~1 min</b></div>
                  <div className="bar mt-1" style={{ background: "#4ade80", width: "6%" }} />
                </div>
              </div>
              <button className="btn w-full mt-4" style={{ background: "#f6c300", color: "#111", minHeight: 52, fontSize: 17 }} onClick={() => setWincar(true)}>
                ▶ Bekijk hoe het in WinCar komt
              </button>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn" style={{ background: "#fff", color: "#14532d" }} onClick={() => setDoc(true)}>
                  <Ico n="doc" s={18} /> {M.knop}
                </button>
                <button className="btn" style={{ border: "1px solid #ffffff55", color: "#fff" }} onClick={() => zet(modus, leeg())}>
                  Nieuw dossier
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-6 text-[13px] mut">
        Demo-omgeving · kentekengegevens komen live uit RDW Open Data en documenten worden door Claude uitgelezen; de handelingen in RDW-portaal, ORB en WinCar worden in deze demo gesimuleerd · voorbeeld-dossiers zijn fictief.
      </footer>

      {wincar && s.run.codes && (
        <WinCarSim modus={modus} d={d} v={v} c={s.run.codes} sluit={() => setWincar(false)} />
      )}

      {doc && s.run.codes && (
        <Document modus={modus} d={d} v={v} c={s.run.codes} sluit={() => setDoc(false)} kopieer={kopieer} gekopieerd={gekopieerd} />
      )}
    </div>
  );
}

/* ---------- WinCar-simulatie (afspelen + doorklikken) ---------- */
const WC_MENU = ["Relaties", "Voorraad", "Verkoop", "Inkoop", "Werkplaats", "Archief", "Rapportages"];
const vandaag = () => new Date().toLocaleDateString("nl-NL", { day: "2-digit", month: "2-digit", year: "numeric" });

function wcScenes(modus, d, v, c) {
  const vk = modus === "verkoop";
  const auto = v ? `${v.merk} ${v.model}` : "Voertuig";
  const p = getal(d.prijs);
  const relnr = vk ? "10482" : "10483";
  const rel = `${relnr} · ${d.naam}`;
  const dat = vandaag();
  const rdw = { merk: v?.merk || "—", model: v?.model || "—", bouwjaar: v?.bouwjaar || "—", brandstof: v?.brandstof || "—", kleur: v?.kleur || "—", catalogus: eur(v?.catalogusprijs) };
  const achternaam = d.naam.trim().split(/\s+/).slice(-1)[0] || d.naam;
  const totalen =
    d.regeling === "btw"
      ? { excl: eur(p / 1.21, 2), btw: eur(p - p / 1.21, 2), totaal: eur(p, 2), regeling: "BTW-auto · 21%" }
      : { excl: eur(p, 2), btw: "n.v.t.", totaal: eur(p, 2), regeling: "Margeregeling (art. 28b Wet OB)" };

  return [
    {
      id: "relatie", titel: vk ? "Klantkaart koper" : "Relatie verkoper", menu: "Relaties", scherm: "relatie",
      acties: [
        { t: "klik", el: "menu-Relaties" },
        { t: "typ", veld: "zoek", w: achternaam },
        { t: "klik", el: "btn-zoek", zet: { zoekres: "Geen relatie gevonden" } },
        { t: "klik", el: "btn-nieuw", zet: { nieuw: true, soort: vk ? "Klant (particulier)" : "Leverancier (particulier)", relnr: "(nieuw)" } },
        { t: "typ", veld: "naam", w: d.naam },
        { t: "typ", veld: "adres", w: d.adres },
        { t: "typ", veld: "postcode", w: d.postcode },
        { t: "typ", veld: "plaats", w: d.plaats },
        { t: "typ", veld: "email", w: d.email },
        vk ? { t: "typ", veld: "rijbewijs", w: d.rijbewijs } : { t: "typ", veld: "iban", w: d.iban },
        { t: "klik", el: "btn-opslaan", zet: { relnr } },
        { t: "toast", w: `Relatie ${relnr} opgeslagen` },
      ],
    },
    vk
      ? {
          id: "voertuig", titel: "Autokaart bijwerken", menu: "Voorraad", scherm: "voertuig",
          acties: [
            { t: "klik", el: "menu-Voorraad" },
            { t: "typ", veld: "zoekkenteken", w: d.kenteken },
            { t: "klik", el: "btn-open", zet: { ...rdw, kenteken: d.kenteken, meldcode: d.meldcode, kaartnr: "WC-08713", status: "Voorraad", vraagprijs: eur(p) } },
            { t: "typ", veld: "km", w: d.km },
            { t: "zet", v: { status: "Verkocht" } },
            { t: "typ", veld: "relatie", w: rel },
            { t: "zet", v: { rdwstatus: "Tenaamgesteld op naam koper", rdwcode: c.tn, rdwdatum: dat, voorraad: "Afgemeld uit bedrijfsvoorraad" } },
            { t: "klik", el: "btn-opslaan" },
            { t: "toast", w: `Autokaart ${d.kenteken} bijgewerkt` },
          ],
        }
      : {
          id: "voertuig", titel: "Nieuwe autokaart", menu: "Voorraad", scherm: "voertuig",
          acties: [
            { t: "klik", el: "menu-Voorraad" },
            { t: "klik", el: "btn-nieuw", zet: { status: "Nieuw", kaartnr: "(nieuw)" } },
            { t: "typ", veld: "kenteken", w: d.kenteken },
            { t: "klik", el: "btn-rdw", zet: rdw },
            { t: "typ", veld: "meldcode", w: d.meldcode },
            { t: "typ", veld: "km", w: d.km },
            { t: "typ", veld: "inkoopprijs", w: eur(p) },
            { t: "typ", veld: "relatie", w: rel },
            { t: "zet", v: { status: "Voorraad (inkoop)", rdwstatus: "Opgenomen in bedrijfsvoorraad", rdwcode: c.vw, rdwdatum: dat, voorraad: "Aangemeld (ORB)" } },
            { t: "klik", el: "btn-opslaan", zet: { kaartnr: c.kaart } },
            { t: "toast", w: `Autokaart ${c.kaart} aangemaakt` },
          ],
        },
    {
      id: "factuur", titel: vk ? "Verkoopfactuur" : "Inkoopfactuur", menu: vk ? "Verkoop" : "Inkoop", scherm: "factuur",
      acties: [
        { t: "klik", el: vk ? "menu-Verkoop" : "menu-Inkoop" },
        { t: "klik", el: "btn-nieuw", zet: { factnr: c.fact, datum: dat, fstatus: "Concept" } },
        { t: "typ", veld: "frelatie", w: rel },
        { t: "zet", v: { regel: `${auto} · ${d.kenteken} · ${d.km} km`, bedrag: totalen.excl } },
        { t: "zet", v: { regeling: totalen.regeling, excl: totalen.excl, btw: totalen.btw, totaal: totalen.totaal } },
        vk ? { t: "zet", v: { betaling: "Aanbetaling verwerkt · restant bij aflevering" } } : { t: "zet", v: { betaling: `Overmaken naar ${d.iban}` } },
        { t: "klik", el: "btn-boeken", zet: { fstatus: "Geboekt" } },
        { t: "toast", w: `${vk ? "Verkoopfactuur" : "Inkoopfactuur"} ${c.fact} geboekt` },
      ],
    },
    {
      id: "dossier", titel: "Digitaal autodossier", menu: "Archief", scherm: "dossier",
      acties: [
        { t: "klik", el: "menu-Archief", zet: { kop: `Autodossier ${d.kenteken} · ${auto}` } },
        { t: "zet", v: { docs: [vk ? "Koopcontract (PDF)" : "Inkoopcontract (PDF)"] } },
        { t: "zet", v: { docs: [vk ? "Koopcontract (PDF)" : "Inkoopcontract (PDF)", vk ? "Rijbewijs koper (scan)" : "Legitimatie verkoper (scan)"] } },
        { t: "zet", v: { docs: [vk ? "Koopcontract (PDF)" : "Inkoopcontract (PDF)", vk ? "Rijbewijs koper (scan)" : "Legitimatie verkoper (scan)", vk ? "Tenaamstellingsverslag (PDF)" : `Vrijwaringsbewijs ${c.vw} (PDF)`] } },
        { t: "zet", v: { docs: [vk ? "Koopcontract (PDF)" : "Inkoopcontract (PDF)", vk ? "Rijbewijs koper (scan)" : "Legitimatie verkoper (scan)", vk ? "Tenaamstellingsverslag (PDF)" : `Vrijwaringsbewijs ${c.vw} (PDF)`, `${vk ? "Verkoopfactuur" : "Inkoopfactuur"} ${c.fact} (PDF)`] } },
        { t: "klik", el: "btn-mail", zet: { mail: vk ? `Factuur en verslag klaar om te mailen naar ${d.email}` : `Vrijwaring klaar om te mailen naar ${d.email}` } },
        { t: "toast", w: "Dossier compleet" },
      ],
    },
  ];
}

function eindstand(sc) {
  const o = {};
  sc.acties.forEach((a) => {
    if (a.t === "typ") o[a.veld] = a.w;
    if (a.t === "zet") Object.assign(o, a.v);
    if (a.t === "klik" && a.zet) Object.assign(o, a.zet);
  });
  return o;
}

function WcVeld({ k, label, vals, actief, breed }) {
  const w = vals[k] ?? "";
  const fl = vals._flash && vals._flash[k];
  return (
    <div className={`wc-f ${breed ? "wc-breed" : ""}`}>
      <label>{label}</label>
      <div key={fl || 0} data-wc={`f-${k}`} className={`wc-in ${actief === `f-${k}` ? "on" : ""} ${fl ? "wc-flash" : ""}`}>{w}</div>
    </div>
  );
}

function WcScherm({ sc, vals, actief, modus }) {
  const vk = modus === "verkoop";
  const V = (k, label, breed) => <WcVeld k={k} label={label} vals={vals} actief={actief} breed={breed} />;
  const B = (id, label) => <span data-wc={`btn-${id}`} className={`wc-btn ${actief === `btn-${id}` ? "on" : ""}`}>{label}</span>;
  if (sc.scherm === "relatie")
    return (
      <>
        <div className="wc-tool">{B("nieuw", "Nieuw")}{B("opslaan", "Opslaan")}<span className="wc-sep" />Zoek relatie {V("zoek", "")}{B("zoek", "Zoeken")}<span className="wc-mut">{vals.zoekres || ""}</span></div>
        <div className="wc-main">
          <div className="wc-pan">
            <h4>Relatiekaart {vals.relnr ? `· ${vals.relnr}` : ""}</h4>
            <div className="wc-grid">
              {V("soort", "Soort relatie")}{V("naam", "Naam", true)}{V("adres", "Adres", true)}{V("postcode", "Postcode")}{V("plaats", "Plaats")}{V("email", "E-mail", true)}
              {vk ? V("rijbewijs", "Rijbewijsnr.") : V("iban", "IBAN")}
            </div>
          </div>
        </div>
      </>
    );
  if (sc.scherm === "voertuig")
    return (
      <>
        <div className="wc-tool">{B("nieuw", "Nieuw")}{B("opslaan", "Opslaan")}<span className="wc-sep" />Kenteken {V("zoekkenteken", "")}{B("open", "Openen")}{B("rdw", "RDW-gegevens ophalen")}</div>
        <div className="wc-main wc-two">
          <div className="wc-pan">
            <h4>Autokaart {vals.kaartnr ? `· ${vals.kaartnr}` : ""}</h4>
            {V("kenteken", "Kenteken")}{V("merk", "Merk")}{V("model", "Model")}{V("bouwjaar", "Bouwjaar")}{V("brandstof", "Brandstof")}{V("kleur", "Kleur")}{V("meldcode", "Meldcode")}{V("km", "Km-stand")}
          </div>
          <div className="wc-pan">
            <h4>Prijzen &amp; status</h4>
            {V("catalogus", "Catalogusprijs")}{vk ? V("vraagprijs", "Verkoopprijs") : V("inkoopprijs", "Inkoopprijs")}{V("status", "Status")}{V("relatie", vk ? "Koper" : "Leverancier")}
            <h4 className="mt-3">RDW</h4>
            {V("rdwstatus", "RDW-status")}{V("rdwcode", vk ? "Tenaamst.code" : "Vrijwaringsnr.")}{V("rdwdatum", "Datum")}{V("voorraad", "Bedrijfsvoorraad")}
          </div>
        </div>
      </>
    );
  if (sc.scherm === "factuur")
    return (
      <>
        <div className="wc-tool">{B("nieuw", "Nieuwe factuur")}{B("boeken", "Boeken")}<span className="wc-sep" /><span className="wc-mut">{vk ? "Verkoopfacturen" : "Inkoopfacturen"}</span></div>
        <div className="wc-main">
          <div className="wc-pan">
            <h4>{vk ? "Verkoopfactuur" : "Inkoopfactuur"} {vals.factnr ? `· ${vals.factnr}` : ""}</h4>
            <div className="wc-grid">{V("datum", "Datum")}{V("fstatus", "Status")}{V("frelatie", vk ? "Debiteur" : "Crediteur", true)}{V("regeling", "Regeling", true)}</div>
            <div className="wc-tab">
              <div className="wc-tr wc-th"><span>Omschrijving</span><span>Bedrag</span></div>
              <div className="wc-tr"><span data-wc="f-regel" className={vals._flash?.regel ? "wc-flash" : ""} key={vals._flash?.regel || 0}>{vals.regel || ""}</span><span>{vals.bedrag || ""}</span></div>
              <div className="wc-tr"><span /><span /></div>
            </div>
            <div className="wc-tot">
              {V("excl", vk && vals.regeling?.startsWith("BTW") ? "Excl. BTW" : "Subtotaal")}{V("btw", "BTW")}{V("totaal", "Totaal")}{V("betaling", "Betaling", true)}
            </div>
          </div>
        </div>
      </>
    );
  return (
    <>
      <div className="wc-tool">{B("mail", "E-mail klaarzetten")}<span className="wc-sep" /><span className="wc-mut">Documentarchief</span></div>
      <div className="wc-main">
        <div className="wc-pan">
          <h4>{vals.kop || "Autodossier"}</h4>
          <div className="wc-tab">
            <div className="wc-tr wc-th"><span>Document</span><span>Toegevoegd</span></div>
            {(vals.docs || []).map((x, i) => (
              <div className="wc-tr wc-flash" key={x}><span>{x}</span><span>{vandaag()} · AutoFlow</span></div>
            ))}
          </div>
          <div className="mt-3">{V("mail", "E-mail", true)}</div>
        </div>
      </div>
    </>
  );
}

function WinCarSim({ modus, d, v, c, sluit }) {
  const scenes = React.useMemo(() => wcScenes(modus, d, v, c), [modus, d, v, c]);
  const [pos, setPos] = useState({ s: 0, a: 0 });
  const [vals, setVals] = useState({});
  const [spelen, setSpelen] = useState(true);
  const [snel, setSnel] = useState(1);
  const [actief, setActief] = useState(null);
  const [druk, setDruk] = useState(false);
  const [toast, setToast] = useState(null);
  const [klaar, setKlaar] = useState(false);
  const [verberg, setVerberg] = useState(false);
  const [cur, setCur] = useState({ x: 480, y: 260 });
  const win = React.useRef(null);
  const sc = scenes[Math.min(pos.s, scenes.length - 1)];

  const zetV = (id, o, flash = true) =>
    setVals((p) => {
      const oud = p[id] || {};
      const f = flash ? Object.fromEntries(Object.keys(o).map((k) => [k, Date.now() + Math.random()])) : {};
      return { ...p, [id]: { ...oud, ...o, _flash: { ...(oud._flash || {}), ...f } } };
    });

  useEffect(() => {
    if (!spelen || klaar) return;
    let stop = false;
    const w = (ms) => new Promise((r) => setTimeout(r, ms / snel));
    (async () => {
      const s = scenes[pos.s];
      const a = s.acties[pos.a];
      if (!a) {
        await w(1100);
        if (stop) return;
        setActief(null);
        if (pos.s + 1 < scenes.length) setPos({ s: pos.s + 1, a: 0 });
        else setKlaar(true);
        return;
      }
      const doel = a.el || (a.veld ? `f-${a.veld}` : null);
      if (doel) { setActief(doel); await w(520); if (stop) return; }
      if (a.t === "klik") {
        setDruk(true); await w(170); setDruk(false);
        if (a.zet) zetV(s.id, a.zet);
        await w(260);
      } else if (a.t === "typ") {
        for (let i = 1; i <= a.w.length; i++) {
          if (stop) return;
          zetV(s.id, { [a.veld]: a.w.slice(0, i) }, false);
          await w(32);
        }
        await w(180);
      } else if (a.t === "zet") {
        zetV(s.id, a.v);
        await w(520);
      } else if (a.t === "toast") {
        setActief(null);
        setToast(a.w); await w(1500); setToast(null);
      }
      if (stop) return;
      setPos((p) => (p.s === pos.s && p.a === pos.a ? { s: p.s, a: p.a + 1 } : p));
    })();
    return () => { stop = true; };
  }, [pos, spelen, snel, klaar, scenes]);

  React.useLayoutEffect(() => {
    const root = win.current;
    if (!root || !actief) return;
    const el = root.querySelector(`[data-wc="${actief}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const o = root.getBoundingClientRect();
    setCur({ x: r.left - o.left + Math.min(r.width - 6, 28), y: r.top - o.top + r.height * 0.6 });
  }, [actief, pos.s]);

  const spring = (k) => {
    const n = Math.max(0, Math.min(k, scenes.length));
    setVals(Object.fromEntries(scenes.slice(0, n).map((x) => [x.id, eindstand(x)])));
    setToast(null);
    setActief(null);
    setVerberg(false);
    if (n >= scenes.length) { setPos({ s: scenes.length - 1, a: 0 }); setKlaar(true); setSpelen(false); return; }
    setKlaar(false);
    setPos({ s: n, a: 0 });
  };
  const toon = klaar ? scenes[scenes.length - 1] : sc;
  const sv = vals[toon.id] || (klaar ? eindstand(toon) : {});
  const totaal = scenes.reduce((n, x) => n + x.acties.length, 0);
  const gedaan = klaar ? totaal : scenes.slice(0, pos.s).reduce((n, x) => n + x.acties.length, 0) + pos.a;

  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") sluit();
      if (e.key === " ") { e.preventDefault(); setSpelen((x) => !x); }
      if (e.key === "ArrowRight") spring(pos.s + 1);
      if (e.key === "ArrowLeft") spring(pos.a > 0 ? pos.s : pos.s - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#05080de6] overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="WinCar-simulatie">
      <div className="max-w-[1120px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-white">
          <div>
            <div className="hd font-bold text-[20px] leading-tight">Zo komt het dossier in WinCar</div>
            <div className="text-[13px] text-[#b8c2cf]">Vertraagd afgespeeld · de bot doet dit in een paar seconden · simulatie</div>
          </div>
          <button className="btn" style={{ background: "#fff", color: "#111" }} onClick={sluit}><Ico n="x" s={18} /> Sluiten</button>
        </div>

        <div className="wcwrap">
          <div className="wc" ref={win}>
            <div className="wc-title">
              <span className="wc-logo">W</span>
              <span>WinCar · Autobedrijf Voorbeeld B.V. · Vestiging Hengelo</span>
              <span className="wc-sim">Simulatie</span>
              <span className="ml-auto opacity-70">— ▢ ✕</span>
            </div>
            <div className="wc-menu">
              {WC_MENU.map((m) => (
                <span key={m} data-wc={`menu-${m}`} className={`${toon.menu === m ? "on" : ""} ${actief === `menu-${m}` ? "hov" : ""}`}>{m}</span>
              ))}
            </div>
            <div className="wc-body">
              <div className="wc-side">
                <div className="wc-side-h">{toon.menu}</div>
                {scenes.map((x, i) => (
                  <div key={x.id} className={`wc-side-i ${x.id === toon.id ? "on" : ""}`}>{x.titel}</div>
                ))}
                <div className="wc-side-h mt-4">Werkbak AutoFlow</div>
                <div className="wc-side-i">{d.kenteken} · {kort(d.naam)}</div>
              </div>
              <div className="wc-content">
                <WcScherm sc={toon} vals={sv} actief={actief} modus={modus} />
              </div>
            </div>
            <div className="wc-status"><span>Gebruiker: AutoFlow-bot (namens J. Bosch)</span><span>{vandaag()}</span></div>
            {toast && <div className="wc-toast rise">✓ {toast}</div>}
            {!klaar && (
              <div className={`wc-cur ${druk ? "druk" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)`, transitionDuration: `${450 / snel}ms` }} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" /></svg>
              </div>
            )}
            {klaar && !verberg && (
              <div className="wc-eind rise">
                <div className="wc-eind-k">
                  <div className="hd text-[22px] font-bold">Alles staat in WinCar</div>
                  <ul className="m-0 mt-2 pl-5 text-[14px]">
                    {scenes.map((x) => <li key={x.id}>{x.titel} ✓</li>)}
                  </ul>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    <button className="btn btn-p" onClick={() => { spring(0); setSpelen(true); }}>Opnieuw afspelen</button>
                    <button className="btn btn-g" onClick={() => setVerberg(true)}>Laatste scherm bekijken</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 rounded-xl p-3 flex flex-wrap items-center gap-2" style={{ background: "#141a21", color: "#e7ebf0" }}>
          <button className="btn" style={{ background: "#ffffff14", color: "#fff" }} onClick={() => spring(pos.a > 0 && !klaar ? pos.s : pos.s - 1)} aria-label="Vorige scène">◀◀</button>
          <button className="btn" style={{ background: "#2a55e0", color: "#fff", minWidth: 110 }} onClick={() => (klaar ? (spring(0), setSpelen(true)) : setSpelen((x) => !x))}>
            {klaar ? "Opnieuw" : spelen ? "Pauze" : "Afspelen"}
          </button>
          <button className="btn" style={{ background: "#ffffff14", color: "#fff" }} onClick={() => spring(pos.s + 1)} aria-label="Volgende scène">▶▶</button>
          <button className="btn" style={{ background: "#ffffff14", color: "#fff" }} onClick={() => setSnel((x) => (x === 1 ? 2 : 1))}>{snel}×</button>
          <div className="flex flex-wrap gap-1.5 ml-1">
            {scenes.map((x, i) => (
              <button key={x.id} className="btn" onClick={() => { spring(i); setSpelen(true); }}
                style={{ minHeight: 36, padding: "0 12px", fontSize: 14, background: !klaar && i === pos.s ? "#fff" : i < pos.s || klaar ? "#16a34a33" : "#ffffff10", color: !klaar && i === pos.s ? "#111" : "#e7ebf0" }}>
                {i + 1}. {x.titel}
              </button>
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#ffffff1a] overflow-hidden mt-1">
            <div className="h-full bg-[#4ade80] transition-all duration-300" style={{ width: `${(gedaan / totaal) * 100}%` }} />
          </div>
          <div className="text-[13px] text-[#9aa5b3]">Spatie = pauze · pijltjes = vorige/volgende scène · Esc = sluiten</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- PDF-voorbeeld ---------- */
function Document({ modus, d, v, c, sluit, kopieer, gekopieerd }) {
  const prijs = getal(d.prijs);
  const auto = v ? `${v.merk} ${v.model}${v.bouwjaar ? ` (${v.bouwjaar})` : ""}` : "Voertuig";
  const verkoop = modus === "verkoop";
  const mail = verkoop
    ? `Beste ${d.naam},\n\nGefeliciteerd met uw ${auto}! In de bijlage vindt u de factuur (${c.fact}) en het tenaamstellingsverslag. Kenteken ${d.kenteken} staat sinds ${c.tijd} op uw naam.\n\nMet vriendelijke groet,\nAutobedrijf Voorbeeld`
    : `Beste ${d.naam},\n\nHierbij het vrijwaringsbewijs voor de ${auto} met kenteken ${d.kenteken}. Het voertuig staat sinds ${c.tijd} in onze bedrijfsvoorraad; u bent vanaf dat moment niet meer aansprakelijk. Het bedrag van ${eur(prijs, 2)} wordt overgemaakt naar ${d.iban}.\n\nMet vriendelijke groet,\nAutobedrijf Voorbeeld`;

  const Rij = ({ k, w, b }) => (
    <tr><td className="text-[#555] pr-4">{k}</td><td className={`text-right ${b ? "font-bold" : ""}`}>{w}</td></tr>
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#05080dcc] overflow-y-auto p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="Voorbeeld gegenereerd document" onClick={sluit}>
      <div className="max-w-[760px] mx-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-white">
          <div className="font-semibold">{verkoop ? `Autodossier ${d.kenteken} · 2 documenten` : `Vrijwaringsbewijs ${d.kenteken}`}</div>
          <div className="flex gap-2">
            <button className="btn" style={{ background: "#ffffff1a", color: "#fff" }} onClick={() => kopieer(mail)}>
              <Ico n="copy" s={18} /> {gekopieerd ? "Gekopieerd" : "Kopieer e-mailtekst"}
            </button>
            <button className="btn" style={{ background: "#fff", color: "#111" }} onClick={sluit} autoFocus>
              <Ico n="x" s={18} /> Sluiten
            </button>
          </div>
        </div>

        <article className="sheet p-6 sm:p-10">
          <div className="wm">VOORBEELD</div>
          <div className="flex flex-wrap justify-between gap-4 pb-4 border-b-2 border-[#1a1d22]">
            <div>
              <div className="font-bold text-[18px]" style={{ fontFamily: "'Barlow Semi Condensed'" }}>Autobedrijf Voorbeeld</div>
              <div className="text-[13px] text-[#555]">Industrieweg 1 · 7550 AA Hengelo · KvK 00000000</div>
            </div>
            <div className="text-right text-[13px] text-[#555]">
              <div className="font-bold text-[22px] text-[#1a1d22]" style={{ fontFamily: "'Barlow Semi Condensed'" }}>{verkoop ? "Verkoopfactuur" : "Vrijwaringsbewijs"}</div>
              {verkoop ? `Nr. ${c.fact}` : `Vrijwaringsnr. ${c.vw}`}<br />{c.tijd}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 mt-5 text-[14px]">
            <div>
              <div className="text-[12px] font-bold text-[#777] mb-1">{verkoop ? "Koper" : "Vorige eigenaar"}</div>
              {d.naam}<br />{d.adres}<br />{d.postcode} {d.plaats}<br />{d.email}
            </div>
            <div>
              <div className="text-[12px] font-bold text-[#777] mb-1">Voertuig</div>
              {auto}<br />Kenteken {d.kenteken} · meldcode {d.meldcode}<br />Kilometerstand {d.km} km<br />{v?.brandstof && v.brandstof !== "—" ? `Brandstof ${v.brandstof.toLowerCase()}` : ""}
            </div>
          </div>

          {verkoop ? (
            <>
              <table className="mt-6 text-[14px]">
                <tbody>
                  <Rij k={`${auto}, kenteken ${d.kenteken}`} w={eur(d.regeling === "btw" ? prijs / 1.21 : prijs, 2)} />
                  {d.regeling === "btw" && <Rij k="BTW 21%" w={eur(prijs - prijs / 1.21, 2)} />}
                  <Rij k="Totaal te voldoen" w={eur(prijs, 2)} b />
                </tbody>
              </table>
              <p className="text-[13px] text-[#555] mt-2">
                {d.regeling === "btw" ? "Inclusief 21% BTW." : "Levering onder de margeregeling (art. 28b e.v. Wet OB 1968); BTW is niet aftrekbaar."}
              </p>
              <div className="mt-6 p-4 rounded-md bg-[#f3f5f8] text-[14px]">
                <div className="font-bold mb-2">Tenaamstellingsverslag (samenvatting)</div>
                <table><tbody>
                  <Rij k="Tenaamgesteld op" w={d.naam} />
                  <Rij k="Rijbewijsnummer" w={`•••••${d.rijbewijs.slice(-5)}`} />
                  <Rij k="Datum en tijd" w={c.tijd} />
                  <Rij k="Tenaamstellingscode" w={c.tn} />
                  <Rij k="Bedrijfsvoorraad" w="Afgemeld · garagedekking beëindigd" />
                </tbody></table>
              </div>
            </>
          ) : (
            <>
              <p className="mt-6 text-[14px] leading-relaxed">
                Hierbij wordt bevestigd dat het voertuig <b>{auto}</b> met kenteken <b>{d.kenteken}</b> op {c.tijd} is opgenomen in de bedrijfsvoorraad van Autobedrijf Voorbeeld. Vanaf dat moment is <b>{d.naam}</b> als vorige eigenaar gevrijwaard van aansprakelijkheid voor dit voertuig.
              </p>
              <div className="mt-5 p-4 rounded-md bg-[#f3f5f8] text-[14px]">
                <table><tbody>
                  <Rij k="Vrijwaringsnummer" w={c.vw} />
                  <Rij k="Online Registratie Bedrijfsvoorraad" w="Aangemeld" />
                  <Rij k="WinCar autokaart" w={c.kaart} />
                  <Rij k="Inkoopfactuur" w={`${c.fact} · ${eur(prijs, 2)} (${d.regeling === "btw" ? "BTW-auto" : "marge-auto"})`} />
                  <Rij k="Uitbetaling naar" w={d.iban} />
                </tbody></table>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-6 text-[13px] text-[#555]">
                <div className="border-t border-[#999] pt-1">Handtekening namens autobedrijf</div>
                <div className="border-t border-[#999] pt-1">Handtekening vorige eigenaar</div>
              </div>
            </>
          )}
          <p className="text-[12px] text-[#888] mt-8 mb-0">Voorbeelddocument uit de AutoFlow AI-demo · geen officieel RDW-document.</p>
        </article>
      </div>
    </div>
  );
}
