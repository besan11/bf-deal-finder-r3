// DealScope logic: one job each — turn the deal rows into the finder page.
// Prices, discounts and verdicts are computed here from data.js; nothing is
// fetched from the network. The page reads its state from the URL hash so a
// link can open a search, a filter, the comparison or one deal.
import { CHECKED, DEALS } from "./data.js";

export const STORES = {
  amazon: ["Amazon", "https://www.amazon.com/s?k="],
  bestbuy: ["Best Buy", "https://www.bestbuy.com/site/searchpage.jsp?st="],
  walmart: ["Walmart", "https://www.walmart.com/search?q="],
  costco: ["Costco", "https://www.costco.com/CatalogSearch?dept=All&keyword="],
  lenovo: ["Lenovo", "https://www.lenovo.com/us/en/search?query="],
  dell: ["Dell", "https://www.dell.com/en-us/search?q="],
  google: ["Google Store", "https://store.google.com/us/search?q="],
  samsung: ["Samsung", "https://www.samsung.com/us/search/?searchvalue="],
  apple: ["Apple", "https://www.apple.com/us/search/"],
  oura: ["Oura", "https://ouraring.com/search?q="],
  rei: ["REI", "https://www.rei.com/search?q="],
  nothing: ["Nothing", "https://us.nothing.tech/search?q="],
  sonos: ["Sonos", "https://www.sonos.com/en-us/search?query="],
  roborock: ["Roborock", "https://us.roborock.com/search?q="],
  eufy: ["eufy", "https://us.eufy.com/search?q="],
  dyson: ["Dyson", "https://www.dyson.com/en-us/search?text="],
  shark: ["Shark", "https://www.sharkninja.com/search?q="],
  greatjones: ["Great Jones", "https://www.greatjonesgoods.com/search?q="],
  typhur: ["Typhur", "https://www.typhur.com/search?q="],
  hatch: ["Hatch", "https://www.hatch.co/search?q="],
  slumberpod: ["SlumberPod", "https://www.slumberpod.com/search?q="],
  wahoo: ["Wahoo", "https://www.wahoofitness.com/search?q="],
  away: ["Away", "https://www.awaytravel.com/search?q="],
  northface: ["The North Face", "https://www.thenorthface.com/en-us/search?query="],
  nike: ["Nike", "https://www.nike.com/w?q="],
  thinkfun: ["ThinkFun", "https://www.thinkfun.com/search?q="],
  chipolo: ["Chipolo", "https://chipolo.net/search?q="],
  lifepro: ["Lifepro", "https://lifeprofitness.com/search?q="],
  jisulife: ["JisuLife", "https://www.jisulife.com/search?q="],
  moft: ["Moft", "https://www.moft.us/search?q="],
  turtlebeach: ["Turtle Beach", "https://www.turtlebeach.com/search?q="],
  gamesir: ["GameSir", "https://www.gamesir.hk/search?q="],
  nintendo: ["Nintendo", "https://www.nintendo.com/us/search/?q="],
  anker: ["Anker", "https://www.anker.com/search?q="],
  switchbot: ["SwitchBot", "https://www.switchbot.com/search?q="],
  keurig: ["Keurig", "https://www.keurig.com/search?query="],
  hexclad: ["HexClad", "https://hexclad.com/search?q="],
  disney: ["Disney+", "https://www.disneyplus.com/"],
  hbo: ["HBO Max", "https://www.max.com/"],
};

export const SOURCES = {
  W: "WIRED, 28 Nov 2026",
  C: "CNN Underscored, 27 Nov 2026",
  V: "The Verge, 26 Nov 2026",
  9: "9to5Toys / 9to5Google, 27 Nov 2026",
  T: "Tom's Guide, 28 Nov 2026",
  R: "TechRadar, 28 Nov 2026",
  D: "durostechx deals roundup, 28 Nov 2026",
  N: "dealnews, 28 Nov 2026",
  P: "Popular Science, 24 Nov 2026",
  I: "inksight kitchen deals, 26 Nov 2026",
  M: "MacRumors, 12 Nov 2026",
  Y: "cybermondaysale.site, 28 Nov 2026",
  G: "TechBargains, 27 Nov 2026",
  L: "Product Bible, checked 20 Nov 2026",
};

export const CATS = {
  TV: "TVs", LAP: "Laptops", PHN: "Phones", WEAR: "Wearables", AUD: "Audio",
  HOME: "Home", KIT: "Kitchen", BEAU: "Beauty", GAME: "Gaming",
  SMART: "Smart home", TECH: "Gadgets", TRAV: "Travel", FASH: "Fashion",
  TOY: "Toys", SUB: "Streaming",
};

// Same product at several stores, every price verified 28 Nov 2026.
// [product, [store key, price], ...] — the lowest price is starred in code.
export const COMPARE = [
  ["Apple AirPods Pro 3", [["amazon", 149], ["walmart", 149], ["bestbuy", 179.99]]],
  ["Nintendo Switch 2 + Mario Kart World", [["amazon", 499], ["walmart", 499], ["bestbuy", 499.99]]],
  ["Shark TurboBlade Fan", [["amazon", 200], ["bestbuy", 235], ["shark", 400]]],
  ["Philips Sonicare 4100", [["amazon", 30], ["bestbuy", 30], ["philips", 40]]],
  ["HexClad 10-inch Hybrid Pan", [["amazon", 110], ["hexclad", 116]]],
];
STORES.philips = ["Philips", "https://www.usa.philips.com/search?q="];

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const save = (d) => +(d[4] - d[3]).toFixed(2);
const pct = (d) => Math.round((1 - d[3] / d[4]) * 100);
const verdict = (d) => (d[5] ? ["NEW LOW", "low"] : pct(d) >= 40 ? ["STRONG", "strong"] : pct(d) >= 25 ? ["GOOD", "good"] : ["FAIR", "fair"]);
const link = (d) => d[7] ? STORES[d[1]][1] + d[7] : STORES[d[1]][1];
const storeName = (k) => STORES[k][0];

function card(d, i) {
  const [v, vc] = verdict(d);
  const per = d[6] ? "/mo" : "";
  return `<article class="card"><div class="card-top"><span class="store">${esc(storeName(d[1]))}</span><span class="cat">${esc(CATS[d[2]])}</span></div>`
    + `<h3><a href="#/deal/${i}">${esc(d[0])}</a></h3>`
    + `<div class="price"><span class="sale">${money(d[3])}${per}</span><span class="was">${money(d[4])}${per}</span></div>`
    + `<div class="save">SAVE ${money(save(d))}${per} · ${pct(d)}% OFF <span class="pill ${vc}">${v}</span></div>`
    + `<p class="why">${esc(d[9])}</p>`
    + `<p class="meta">Checked ${CHECKED} · ${esc(SOURCES[d[8]])}</p>`
    + `<a class="buy" href="${link(d)}" target="_blank" rel="noopener">View at ${esc(storeName(d[1]))} &rarr;</a></article>`;
}

function topFive() {
  const once = DEALS.map((d, i) => [d, i]).filter(([d]) => !d[6]);
  once.sort((a, b) => save(b[0]) - save(a[0]));
  return once.slice(0, 5).map(([d, i], r) =>
    `<li><span class="rank">${r + 1}</span><a href="#/deal/${i}">${esc(d[0])}</a>`
    + `<span class="top-save">save ${money(save(d))}</span><span class="top-store">${esc(storeName(d[1]))}</span></li>`).join("");
}

function compareCompact() {
  let rows = "";
  for (const [name, prices] of COMPARE) {
    const low = Math.min(...prices.map((p) => p[1]));
    const parts = prices.map(([k, p]) => `${esc(storeName(k))} ${money(p)}${p === low ? " ★" : ""}`);
    rows += `<div class="cmp-row"><span class="cmp-name">${esc(name)}</span><span class="cmp-prices">${parts.join(" · ")}</span></div>`;
  }
  return rows + `<p class="note">★ lowest price found · every price checked ${CHECKED}.</p>`;
}

function compareTable() {
  const heads = ["Product", "Amazon", "Walmart", "Best Buy", "Brand"];
  let rows = "";
  for (const [name, prices] of COMPARE) {
    const low = Math.min(...prices.map((p) => p[1]));
    const cells = {};
    for (const [k, p] of prices) cells[k] = `<td class="${p === low ? "best" : ""}">${money(p)}${p === low ? " ★" : ""}</td>`;
    rows += `<tr><th scope="row">${esc(name)}</th>`
      + `<td>${cells.amazon || "—"}</td><td>${cells.walmart || "—"}</td><td>${cells.bestbuy || "—"}</td>`
      + `<td>${cells.shark || cells.philips || cells.hexclad || "—"}</td></tr>`;
  }
  return `<table class="cmp"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`
    + `<p class="note">★ lowest price found · every price checked ${CHECKED}.</p>`;
}

function stateFromHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const q = new URLSearchParams(qs || "");
  return { path: path || "", q: q.get("q") || "", cat: q.get("cat") || "", store: q.get("store") || "", disc: q.get("disc") || "", sort: q.get("sort") || "save" };
}

function applyState(s) {
  let list = DEALS.map((d, i) => [d, i]);
  if (s.q) { const t = s.q.toLowerCase(); list = list.filter(([d]) => (d[0] + " " + storeName(d[1]) + " " + CATS[d[2]]).toLowerCase().includes(t)); }
  if (s.cat) list = list.filter(([d]) => d[2] === s.cat);
  if (s.store) list = list.filter(([d]) => d[1] === s.store);
  if (s.disc === "40") list = list.filter(([d]) => pct(d) >= 40);
  else if (s.disc === "25") list = list.filter(([d]) => pct(d) >= 25);
  else if (s.disc === "low") list = list.filter(([d]) => d[5] === 1);
  const by = {
    save: (a, b) => save(b[0]) - save(a[0]),
    pct: (a, b) => pct(b[0]) - pct(a[0]),
    low: (a, b) => a[0][3] - b[0][3],
    high: (a, b) => b[0][3] - a[0][3],
  }[s.sort] || ((a, b) => save(b[0]) - save(a[0]));
  list.sort(by);
  return list;
}

function renderMain(s) {
  const list = applyState(s);
  const once = DEALS.filter((d) => !d[6]);
  const total = once.reduce((a, d) => a + save(d), 0);
  const lows = DEALS.filter((d) => d[5]).length;
  const stores = new Set(DEALS.map((d) => d[1])).size;
  $("stats").innerHTML = `<span><b>${DEALS.length}</b> verified deals</span><span><b>${stores}</b> stores</span>`
    + `<span><b>${money(total)}</b> total savings</span><span><b>${lows}</b> all-time lows</span>`
    + `<span>Checked <b>${CHECKED}</b></span>`;
  $("top5").innerHTML = topFive();
  $("compare").innerHTML = compareCompact();
  $("count").textContent = list.length === DEALS.length
    ? `${DEALS.length} deals, biggest savings first`
    : `${list.length} of ${DEALS.length} deals match`;
  $("grid").innerHTML = list.map(([d, i]) => card(d, i)).join("") || `<p class="empty">No deals match — clear the search or filters.</p>`;
  if ($("q").value !== s.q) $("q").value = s.q;
  if ($("cat").value !== s.cat) $("cat").value = s.cat;
  if ($("store").value !== s.store) $("store").value = s.store;
  if ($("disc").value !== s.disc) $("disc").value = s.disc;
  if ($("sort").value !== s.sort) $("sort").value = s.sort;
}

function renderCompare() {
  $("top5-full").innerHTML = topFive();
  $("compare-full").innerHTML = compareTable();
}

function renderDeal(i) {
  const d = DEALS[i];
  if (!d) { location.hash = "#/"; return; }
  const [v, vc] = verdict(d);
  const per = d[6] ? "/mo" : "";
  $("deal").innerHTML = `<article class="detail"><p class="crumb"><a href="#/">&larr; All deals</a></p>`
    + `<div class="card-top"><span class="store">${esc(storeName(d[1]))}</span><span class="cat">${esc(CATS[d[2]])}</span></div>`
    + `<h2>${esc(d[0])}</h2>`
    + `<div class="price big"><span class="sale">${money(d[3])}${per}</span><span class="was">${money(d[4])}${per}</span></div>`
    + `<div class="save">SAVE ${money(save(d))}${per} · ${pct(d)}% OFF <span class="pill ${vc}">${v}</span></div>`
    + `<p class="why">${esc(d[9])}</p>`
    + `<p class="meta">Price checked ${CHECKED} · Source: ${esc(SOURCES[d[8]])}${d[6] ? " · Saving is per month and not counted in the site total." : ""}</p>`
    + `<a class="buy big" href="${link(d)}" target="_blank" rel="noopener">View at ${esc(storeName(d[1]))} &rarr;</a></article>`;
}

function render() {
  const s = stateFromHash();
  const dealMatch = s.path.match(/^deal\/(\d+)$/);
  $("view-main").hidden = false; $("view-compare").hidden = true; $("view-deal").hidden = true;
  if (s.path === "compare") { $("view-main").hidden = true; $("view-compare").hidden = false; renderCompare(); }
  else if (dealMatch) { $("view-main").hidden = true; $("view-deal").hidden = false; renderDeal(+dealMatch[1]); }
  else renderMain(s);
}

function fillSelects() {
  $("cat").innerHTML = `<option value="">All categories</option>` + Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const ss = [...new Set(DEALS.map((d) => d[1]))].sort((a, b) => storeName(a).localeCompare(storeName(b)));
  $("store").innerHTML = `<option value="">All stores</option>` + ss.map((k) => `<option value="${k}">${esc(storeName(k))}</option>`).join("");
}

function pushState() {
  const q = new URLSearchParams();
  const v = (id) => $(id).value;
  if (v("q")) q.set("q", v("q"));
  if (v("cat")) q.set("cat", v("cat"));
  if (v("store")) q.set("store", v("store"));
  if (v("disc")) q.set("disc", v("disc"));
  if (v("sort") !== "save") q.set("sort", v("sort"));
  location.hash = "#/" + (q.toString() ? "?" + q.toString() : "");
}

fillSelects();
for (const id of ["q", "cat", "store", "disc", "sort"]) {
  $(id).addEventListener(id === "q" ? "input" : "change", () => { if (location.hash.startsWith("#/deal/") || location.hash.startsWith("#/compare")) location.hash = "#/"; pushState(); });
}
window.addEventListener("hashchange", render);
render();
