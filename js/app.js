const app = document.getElementById("app");
const toastEl = document.getElementById("toast");

PHRASES.push(
  { g: "idiom", zh: "一路顺风", py: "Yí lù shùn fēng", en: "Have a safe trip (lit. a favourable wind all the way)", ar: "رحلة سعيدة (حرفيًا: ريح طيبة طوال الطريق)" },
  { g: "idiom", zh: "入乡随俗", py: "Rù xiāng suí sú", en: "When in Rome, do as the Romans do", ar: "إذا دخلت بلدًا فاتبع عاداته" },
  { g: "idiom", zh: "熟能生巧", py: "Shú néng shēng qiǎo", en: "Practice makes perfect", ar: "الممارسة تصنع الإتقان" },
  { g: "idiom", zh: "百闻不如一见", py: "Bǎi wén bù rú yí jiàn", en: "Seeing once is better than hearing a hundred times", ar: "ليس الخبر كالمعاينة" },
  { g: "idiom", zh: "有朋自远方来，不亦乐乎", py: "Yǒu péng zì yuǎnfāng lái, bú yì lè hū", en: "Isn't it a joy to have friends come from afar? (Confucius)", ar: "أليس من البهجة أن يأتيك صديق من بعيد؟ (كونفوشيوس)" }
);

const state = {
  lang: "en", theme: "light",
  dict: { q: "", cat: "all" }, cult: "all", biz: "all", cal: "all", ph: "all", tr: ""
};

try {
  const s = JSON.parse(localStorage.getItem("atlas-settings") || "{}");
  if (UI[s.lang]) state.lang = s.lang;
  if (s.theme === "dark" || s.theme === "light") state.theme = s.theme;
  else if (matchMedia("(prefers-color-scheme: dark)").matches) state.theme = "dark";
} catch (e) {}

const save = () => { try { localStorage.setItem("atlas-settings", JSON.stringify({ lang: state.lang, theme: state.theme })); } catch (e) {} };
const t = k => UI[state.lang][k] ?? UI.en[k] ?? k;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const L = obj => obj[state.lang] || obj.en;
const tName = x => state.lang === "zh" ? x.zh : state.lang === "ar" ? x.ar : x.en;
const catLabel = c => c === "business" ? t("cat_business") : t(c);
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0652\u0670\u0640]/g, "")
  .replace(/[\u0622\u0623\u0625]/g, "\u0627").replace(/\u0629/g, "\u0647").replace(/\u0649/g, "\u064a").toLowerCase();
const imgOf = x => `images/${x.img || x.id}.jpg`;
const arrow = `<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const speakIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" class="fill"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>`;
const searchIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`;

/* Other scripts (learn.js, games.js, extras.js) add pages and hook into every render. */
const Hooks = { leave: [], mount: [] };
const NAV_OF = { term: "dictionary", civilizations: "culture", calendar: "culture", phrases: "dictionary", translator: "dictionary", faq: "about", credits: "about" };

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toast.tm);
  toast.tm = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function speak(text) {
  if (!("speechSynthesis" in window)) return toast(t("noVoice"));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN"; u.rate = Prefs.get("rate");
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("zh"));
  if (v) u.voice = v;
  else if (speechSynthesis.getVoices().length && !speak.warned) { speak.warned = true; setTimeout(() => toast(t("noVoice")), 400); }
  speechSynthesis.speak(u);
  Progress.bump("listens");
}

/* ---------- shared pieces ---------- */
function photo(src, cls = "", zh = "") {
  return `<div class="ph ${cls}" data-zh="${esc(zh)}"><img src="${src}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('noimg');this.remove()"></div>`;
}

function pageHead(title, lead, img) {
  return `<section class="page-head${img ? " has-img" : ""}">
    ${img ? `<div class="ph-bg">${photo(img)}</div>` : ""}
    <div class="wrap">
      <a href="#home" class="back">${t("back")}</a>
      <h1>${title}</h1>
      <p>${lead}</p>
    </div>
  </section>`;
}

function chips(list, active, attr) {
  return `<div class="chips">${list.map(([v, label]) =>
    `<button type="button" class="chip${active === v ? " on" : ""}" data-${attr}="${v}">${label}</button>`).join("")}</div>`;
}

function matches(x, q) {
  if (!q) return true;
  const p = plain(q);
  return [x.zh, x.en, x.ar, x.pinyin || x.py].some(v => v && (plain(v).includes(p) || v.includes(q)));
}

function termRow(x, i = 0) {
  return `<a href="#term-${x.id}" class="row" style="--i:${i}">
    ${photo(imgOf(x), "thumb", x.zh.charAt(0))}
    <span class="row-main"><b lang="zh-CN">${x.zh}</b><small>${PY.html(x.pinyin)} – ${x.en}</small></span>
    <span class="row-ar" lang="ar" dir="rtl">${x.ar}</span>
    <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
  </a>`;
}

function termCard(x, i = 0) {
  return `<a href="#term-${x.id}" class="tcard" style="--i:${i}">
    ${photo(imgOf(x), "", x.zh.charAt(0))}
    <span class="tc-body"><b lang="zh-CN">${x.zh}</b><span>${tName(x) === x.zh ? x.en : tName(x)}</span><small>${PY.html(x.pinyin)} · ${catLabel(x.category)}</small></span>
  </a>`;
}

/* ---------- home ---------- */
const birds = `<svg class="birds" viewBox="0 0 200 70" aria-hidden="true">${[[20, 40, 1], [52, 22, .8], [80, 36, .9], [110, 14, .7], [128, 44, .8], [160, 28, .6], [62, 56, .6]]
  .map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10 0 Q-5 -6 0 0 Q5 -6 10 0"/>`).join("")}</svg>`;

function blossomBranch() {
  const fl = [[250, 40, 12], [214, 70, 14], [180, 56, 10], [150, 96, 13], [120, 80, 9], [196, 120, 11], [236, 104, 9], [96, 118, 12], [70, 96, 8], [266, 140, 10], [140, 140, 9]];
  const petal = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a =>
    `<ellipse cy="${-r * .6}" rx="${r * .42}" ry="${r * .6}" transform="rotate(${a})"/>`).join("")}<circle r="${r * .2}" class="eye"/></g>`;
  return `<svg class="branch" viewBox="0 0 300 190" aria-hidden="true">
    <path class="twig" d="M310 10 C250 40 200 60 150 96 S80 130 40 150"/>
    <path class="twig thin" d="M230 52 C220 80 210 100 196 120 M150 96 C160 115 170 130 180 150 M110 112 C100 100 85 95 70 96"/>
    ${fl.map(f => petal(...f)).join("")}
  </svg>`;
}

const cloudOrn = `<svg class="orn-cloud" viewBox="0 0 160 60" aria-hidden="true"><path d="M0 40 H40 c0-14 22-14 22 0 c0 9-14 9-14 1 M62 40 H90 c0-18 28-18 28 0 c0 12-18 12-18 1 M118 40 H160 M20 52 H120"/></svg>`;

function viewHome() {
  const pops = t("pop");
  return `<section class="hero">
    <div class="scene" aria-hidden="true">
      <div class="hero-sun"></div>
      ${birds}
      <div class="layer pyr">${photo("images/giza.jpg")}</div>
      <div class="layer pag">${photo("images/pagoda.jpg")}</div>
      <div class="scene-fade"></div>
      <svg class="boat" viewBox="0 0 60 70"><path d="M30 4 L30 52 M30 6 L52 48 L30 48Z M30 12 L12 46 L30 46Z" class="sail"/><path d="M8 54 H54 L46 62 H16Z"/></svg>
      ${blossomBranch()}
    </div>
    <div class="hero-copy">
      ${cloudOrn}
      <h1>${t("heroTitle")}</h1>
      <p>${t("heroSub")}</p>
      <span class="rule"></span>
      <a href="#culture" class="btn red">${t("start")} ${arrow}</a>
    </div>
  </section>

  <div class="search-row">
    <span class="dline"></span>
    <form class="search" id="homeSearch" role="search">
      ${searchIcon}
      <input type="search" id="homeQ" placeholder="${t("search")}" autocomplete="off" aria-label="${t("search")}">
      <button type="submit" aria-label="Search">${arrow}</button>
    </form>
    <span class="dline"></span>
  </div>

  <section class="cards4 wrap">
    ${[
      ["civilizations", "civ", "cream", "nefertiti", eyeIcon],
      ["culture", "cult", "red", "pagoda2", lanternIcon],
      ["dictionary", "dict", "ink", "inkscape", bookIcon],
      ["business", "biz", "sage", "business", caseIcon]
    ].map(([href, k, tone, img, icon], i) => `<a href="#${href}" class="fcard ${tone}" style="--i:${i}">
      ${photo(`images/${img}.jpg`, "fc-img")}
      <span class="fc-icon">${icon}</span>
      <span class="fc-text"><b>${t(k)}</b><span>${t(k + "Sub")}</span><em>${t("explore")} ${arrow}</em></span>
      ${tone === "sage" ? `<svg class="mini-pyr" viewBox="0 0 80 40" aria-hidden="true"><path d="M0 40 L26 8 L52 40Z"/><path d="M36 40 L56 18 L76 40Z" opacity=".7"/></svg>` : ""}
    </a>`).join("")}
  </section>

  ${homeToday()}

  <section class="lower wrap">
    <div class="popular">
      <h2>${flameIcon}${t("popular")}</h2>
      <div class="pop-chips">${pops.map((p, i) => `<button type="button" data-pop="${i}">${p}</button>`).join("")}</div>
    </div>
    <a href="#about" class="banner">
      ${photo("images/lotus.jpg", "b-lotus")}
      ${photo("images/bridge.jpg", "b-bridge")}
      <span class="b-text"><b>${t("bridgeTitle")}</b><small>${t("bridgeCta")} ${arrow}</small></span>
    </a>
    <div class="quick">
      <h2>${gridIcon}${t("quick")}</h2>
      <div class="q-row">
        ${[["dictionary", "dict", bookIcon], ["calendar", "calendar", calIcon], ["phrases", "phrases", chatIcon], ["translator", "translator", transIcon]]
          .map(([h, k, ic]) => `<a href="#${h}" class="qt"><span>${ic}</span>${t(k)}</a>`).join("")}
      </div>
    </div>
  </section>`;
}

/* icons */
var eyeIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 22 Q24 6 44 22 Q24 36 4 22Z"/><circle cx="24" cy="21" r="6" class="fill"/><path d="M18 28 L14 40 M24 29 V36 Q24 42 30 40 M30 27 L38 34"/></svg>`;
var lanternIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3v5M18 8h12M17 40h14M24 40v5"/><ellipse cx="24" cy="24" rx="12" ry="15"/><path d="M24 9v30M18 11c-4 8-4 18 0 27M30 11c4 8 4 18 0 27"/></svg>`;
var bookIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12C19 8 11 8 5 10v28c6-2 14-2 19 2 5-4 13-4 19-2V10c-6-2-14-2-19 2zM24 12v28"/><path d="M10 17h9M10 23h9M29 17h9M29 23h9"/></svg>`;
var caseIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="14" width="38" height="26" rx="4"/><path d="M17 14V9h14v5M5 25h38M21 25v4h6v-4"/></svg>`;
var flameIcon = `<svg class="h-ic" viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>`;
var gridIcon = `<svg class="h-ic" viewBox="0 0 24 24" aria-hidden="true"><rect class="fill" x="3" y="3" width="8" height="8" rx="1.5"/><rect class="fill" x="13" y="3" width="8" height="8" rx="1.5"/><rect class="fill" x="3" y="13" width="8" height="8" rx="1.5"/><rect class="fill" x="13" y="13" width="8" height="8" rx="1.5"/></svg>`;
var calIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="10" width="34" height="31" rx="4"/><path d="M7 19h34M16 6v8M32 6v8"/><path d="M14 26h4M22 26h4M30 26h4M14 33h4M22 33h4" /></svg>`;
var chatIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10h26v17H17l-7 6v-6H6z"/><path d="M36 17h6v16h-4v5l-6-5H20v-3"/><path d="M12 18h14" /></svg>`;
var transIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10h18M15 6v4M10 10c1 7 6 12 12 15M21 10c-1 7-6 13-13 16"/><path d="M26 42l8-20 8 20M29 35h10"/></svg>`;

/* ---------- dictionary / culture / business ---------- */
function dictResults() {
  const { q, cat } = state.dict;
  const list = TERMS.filter(x => (cat === "all" || x.category === cat) && matches(x, q.trim()));
  if (!list.length) return `<p class="empty">${t("noResults")}</p>`;
  return `<p class="count">${list.length} ${t("results")}</p>` + list.map(termRow).join("");
}

function viewDictionary() {
  const cats = ["all", "festivals", "traditions", "art", "philosophy", "history", "egypt", "bridge", "business", "technology", "office", "finance", "marketing"];
  return `${pageHead(t("dictTitle"), t("dictLead"), "images/inkscape.jpg")}
  <section class="wrap page">
    <form class="search big" id="dictForm" role="search">
      ${searchIcon}
      <input type="search" id="dictQ" value="${esc(state.dict.q)}" placeholder="${t("search")}" autocomplete="off" aria-label="${t("search")}">
      <button type="submit" aria-label="Search">${arrow}</button>
    </form>
    ${chips(cats.map(c => [c, c === "all" ? t("all") : catLabel(c)]), state.dict.cat, "cat")}
    <div class="list" id="dictList">${dictResults()}</div>
  </section>`;
}

function gridView(section, key, title, lead, img) {
  const cats = ["all", ...CATEGORIES[section]];
  const f = state[key];
  const list = TERMS.filter(x => x.section === section && (f === "all" || x.category === f));
  return `${pageHead(title, lead, img)}
  <section class="wrap page">
    ${chips(cats.map(c => [c, c === "all" ? t("all") : catLabel(c)]), f, key)}
    <div class="tgrid">${list.map(termCard).join("")}</div>
  </section>`;
}

function viewTerm(id) {
  const x = TERMS.find(v => v.id === id);
  if (!x) return viewDictionary();
  const rel = (x.related || []).map(r => TERMS.find(v => v.id === r)).filter(Boolean);
  const backTo = x.section === "business" ? "business" : "dictionary";
  return `<section class="wrap page term">
    <a href="#${backTo}" class="back">${t("back")}</a>
    <div class="term-top">
      ${photo(imgOf(x), "term-img", x.zh.charAt(0))}
      <div class="term-head">
        <div class="zh-row"><h1 lang="zh-CN">${x.zh}</h1>
          <button type="button" class="speak" data-say="${esc(x.zh)}" aria-label="${t("listen")}">${speakIcon}</button></div>
        <p class="py">${PY.html(x.pinyin)}</p>
        <p class="tr-en">${state.lang === "ar" ? x.ar : x.en}</p>
        <p class="tr-alt" ${state.lang === "ar" ? "" : 'lang="ar" dir="rtl"'}>${state.lang === "ar" ? x.en : x.ar}</p>
        <span class="tag">${catLabel(x.category)}</span>
        ${termTools(x)}
      </div>
    </div>
    <dl class="facts">
      <div><dt>${t("description")}</dt><dd>${L(x.desc)}</dd></div>
      ${termFacts(x)}
      ${x.example ? `<div><dt>${t("example")}</dt><dd>
        <span class="ex-zh" lang="zh-CN">${x.example.zh}</span>
        <button type="button" class="speak sm" data-say="${esc(x.example.zh)}" aria-label="${t("listen")}">${speakIcon}</button>
        <span class="ex-py">${PY.html(x.example.pinyin)}</span><span class="ex-tr">${state.lang === "ar" ? x.example.ar : x.example.en}</span></dd></div>` : ""}
      ${rel.length ? `<div><dt>${t("related")}</dt><dd class="pills">${rel.map(r => `<a href="#term-${r.id}" lang="zh-CN">${r.zh}<small>${tName(r) === r.zh ? r.en : tName(r)}</small></a>`).join("")}</dd></div>` : ""}
    </dl>
    ${termNav(x)}
  </section>`;
}

/* ---------- civilizations ---------- */
function viewCiv() {
  return `${pageHead(t("civTitle"), t("civLead"), "images/giza.jpg")}
  <section class="wrap page">
    <div class="civ-heads">
      <div class="ch eg">${photo("images/nefertiti.jpg")}<b>${t("egypt")}</b></div>
      <div class="ch cn">${photo("images/beijing.jpg")}<b>${t("china")}</b></div>
    </div>
    <ol class="timeline">${TIMELINE.map((e, i) => `<li class="tl ${e.c}" style="--i:${i}">
      <span class="dot"></span>
      <div class="tl-card"><time>${e.y}</time><p>${L(e)}</p>
        ${e.term ? `<a href="#term-${e.term}">${t("explore")} ${arrow}</a>` : ""}</div>
    </li>`).join("")}</ol>
  </section>`;
}

/* ---------- calendar ---------- */
function localToday() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function parseDay(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }

function viewCalendar() {
  const today = localToday();
  const loc = state.lang === "zh" ? "zh-CN" : state.lang === "ar" ? "ar-EG" : "en-GB";
  const list = EVENTS.filter(e => state.cal === "all" || e.c === state.cal || e.c === "both")
    .map(e => ({ ...e, date: parseDay(e.d) })).filter(e => e.date >= today).sort((a, b) => a.date - b.date);
  return `${pageHead(t("calTitle"), t("calLead"), "images/yuanxiaojie.jpg")}
  <section class="wrap page">
    ${chips([["all", t("all")], ["cn", t("china")], ["eg", t("egypt")]], state.cal, "cal")}
    <div class="events">${list.map((e, i) => {
      const days = Math.round((e.date - today) / 864e5);
      return `<div class="ev ${e.c}" style="--i:${i}">
        <span class="ev-date"><b>${e.date.toLocaleDateString(loc, { day: "numeric" })}</b><small>${e.date.toLocaleDateString(loc, { month: "short" })} ${e.date.getFullYear()}</small></span>
        <span class="ev-main"><b>${L(e)}</b><small>${e.c === "cn" ? t("china") : e.c === "eg" ? t("egypt") : t("both")}</small></span>
        <span class="ev-left">${days === 0 ? t("today") : `<b>${days}</b> ${t("daysLeft")}`}</span>
        ${e.term ? `<a href="#term-${e.term}" class="ev-link" aria-label="${t("explore")}">${arrow}</a>` : ""}
      </div>`;
    }).join("")}</div>
    <p class="note">${t("approxNote")}</p>
  </section>`;
}

/* ---------- phrases ---------- */
function phraseCard(p, i = 0) {
  return `<div class="phrase" style="--i:${i}">
    <div class="p-zh"><b lang="zh-CN">${p.zh}</b><button type="button" class="speak sm" data-say="${esc(p.zh)}" aria-label="${t("listen")}">${speakIcon}</button></div>
    <span class="p-py">${PY.html(p.py)}</span>
    <span class="p-en">${p.en}</span>
    <span class="p-ar" lang="ar" dir="rtl">${p.ar}</span>
  </div>`;
}

function viewPhrases() {
  const groups = [["all", t("all")], ["greet", t("g_greet")], ["travel", t("g_travel")], ["work", t("g_work")], ["idiom", state.lang === "ar" ? "أمثال وحِكم" : state.lang === "zh" ? "成语" : "Idioms"]];
  const list = PHRASES.filter(p => state.ph === "all" || p.g === state.ph);
  return `${pageHead(t("phTitle"), t("phLead"), "images/chawenhua.jpg")}
  <section class="wrap page">
    ${chips(groups, state.ph, "ph")}
    <div class="phrases">${list.map(phraseCard).join("")}</div>
  </section>`;
}

/* ---------- translator ---------- */
function trResults() {
  const q = state.tr.trim();
  if (!q) return `<p class="empty">${t("trEmpty")}</p>`;
  const w = TERMS.filter(x => matches(x, q));
  const p = PHRASES.filter(x => matches(x, q));
  if (!w.length && !p.length) return `<p class="empty">${t("noResults")}</p>`;
  return `${w.length ? `<h3>${t("words")}</h3><div class="tr-words">${w.map(x => `<a href="#term-${x.id}" class="tr-card">
      <b lang="zh-CN">${x.zh}</b><span class="py">${PY.html(x.pinyin)}</span><span>${x.en}</span><span lang="ar" dir="rtl">${x.ar}</span></a>`).join("")}</div>` : ""}
    ${p.length ? `<h3>${t("sentences")}</h3><div class="phrases">${p.map(phraseCard).join("")}</div>` : ""}`;
}

function viewTranslator() {
  return `${pageHead(t("trTitle"), t("trLead"))}
  <section class="wrap page">
    <div class="search big"><span>${transIcon}</span>
      <input type="search" id="trQ" value="${esc(state.tr)}" placeholder="${t("trPlaceholder")}" autocomplete="off" aria-label="${t("trTitle")}"></div>
    <div id="trOut">${trResults()}</div>
  </section>`;
}

/* ---------- about / faq / credits ---------- */
function viewAbout() {
  const stats = [[TERMS.length, t("statWords")], [PHRASES.length, t("statPhrases")], [3, t("statLangs")], [localToday().getFullYear() - 1956, t("statYears")]];
  return `${pageHead(t("aboutTitle"), t("aboutLead"), "images/bridge.jpg")}
  <section class="wrap page about">
    <div class="about-grid">
      <div><p class="big">${t("aboutP1")}</p><p>${t("aboutP2")}</p>
        <a href="#faq" class="btn red">${t("faq")} ${arrow}</a></div>
      <div class="about-pics">${photo("images/nefertiti.jpg")}${photo("images/pagoda2.jpg")}</div>
    </div>
    <div class="stats">${stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("")}</div>
  </section>`;
}

function viewFaq() {
  return `${pageHead(t("faqTitle"), t("aboutLead"))}
  <section class="wrap page">
    <div class="faq">${FAQ.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${L(f.q)}</summary><p>${L(f.a)}</p></details>`).join("")}</div>
  </section>`;
}

function viewCredits() {
  return `${pageHead(t("credTitle"), t("credLead"))}
  <section class="wrap page">
    <ul class="credits">${CREDITS.map(c => `<li>
      <img src="${esc(c.file)}" alt="" loading="lazy" decoding="async">
      <span><b>${esc(c.title || c.file)}</b>
      <small>${t("photoBy")} ${esc(c.creator)} · <a href="${esc(c.license_url)}" target="_blank" rel="noopener">${esc(c.license)}</a> · <a href="${esc(c.source)}" target="_blank" rel="noopener">${t("source")}</a></small></span>
    </li>`).join("")}</ul>
  </section>`;
}

/* ---------- router ---------- */
const routes = {
  home: viewHome,
  dictionary: viewDictionary,
  culture: () => gridView("culture", "cult", t("cultTitle"), t("cultLead"), "images/pagoda2.jpg"),
  business: () => gridView("business", "biz", t("bizTitle"), t("bizLead"), "images/business.jpg"),
  civilizations: viewCiv, calendar: viewCalendar, phrases: viewPhrases, translator: viewTranslator,
  about: viewAbout, faq: viewFaq, credits: viewCredits
};

function applyChrome() {
  const h = document.documentElement;
  h.lang = state.lang === "zh" ? "zh-CN" : state.lang;
  h.dir = state.lang === "ar" ? "rtl" : "ltr";
  h.dataset.theme = state.theme;
  document.querySelectorAll("[data-t]").forEach(el => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === state.lang));
  document.getElementById("themeBtn").setAttribute("aria-label", state.theme === "dark" ? t("light") : t("dark"));
}

function render() {
  Hooks.leave.forEach(f => f());
  const route = location.hash.slice(1) || "home";
  const base = route.startsWith("term-") ? "term" : (routes[route] ? route : "home");
  app.innerHTML = base === "term" ? viewTerm(route.slice(5)) : routes[base]();
  document.body.dataset.route = base;
  const navKey = NAV_OF[base] || base;
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + navKey));
  document.body.classList.remove("menu-open");
  document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
  applyChrome();
  window.scrollTo(0, 0);
  Hooks.mount.forEach(f => f(base, route));
}

/* ---------- events (delegated) ---------- */
app.addEventListener("click", e => {
  const el = e.target.closest("button");
  if (!el) return;
  if (el.dataset.say) return speak(el.dataset.say);
  if (el.dataset.pop !== undefined) {
    const map = [["dictionary", "festivals"], ["civilizations"], ["business"], ["phrases", "travel"], ["phrases", "idiom"], ["dictionary", "bridge"]][+el.dataset.pop];
    if (map[0] === "dictionary") state.dict = { q: "", cat: map[1] };
    if (map[0] === "phrases") state.ph = map[1];
    location.hash = map[0];
    return;
  }
  for (const k of ["cat", "cult", "biz", "cal", "ph"]) {
    if (el.dataset[k] === undefined) continue;
    if (k === "cat") { state.dict.cat = el.dataset.cat; document.getElementById("dictList").innerHTML = dictResults(); }
    else { state[k] = el.dataset[k]; const y = scrollY; render(); scrollTo(0, y); return; }
    el.parentNode.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === el));
  }
});

app.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "homeSearch") {
    state.dict = { q: document.getElementById("homeQ").value, cat: "all" };
    location.hash = "dictionary";
  } else {
    document.activeElement.blur();
  }
});

app.addEventListener("input", e => {
  if (e.target.id === "dictQ") { state.dict.q = e.target.value; document.getElementById("dictList").innerHTML = dictResults(); }
  if (e.target.id === "trQ") { state.tr = e.target.value; document.getElementById("trOut").innerHTML = trResults(); }
});

document.querySelectorAll(".langs button").forEach(b => b.addEventListener("click", () => {
  state.lang = b.dataset.lang; save(); const y = scrollY; render(); scrollTo(0, y);
}));
document.getElementById("themeBtn").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark"; save(); applyChrome();
});
document.getElementById("menuBtn").addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  document.getElementById("menuBtn").setAttribute("aria-expanded", String(open));
});

document.querySelector(".foot-brand .logo").innerHTML = document.querySelector(".topbar .logo").innerHTML;
if ("speechSynthesis" in window) speechSynthesis.getVoices();
window.addEventListener("hashchange", render);
const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
/* All page scripts load at the end of the body, so they are ready by DOMContentLoaded. */
document.addEventListener("DOMContentLoaded", render);
