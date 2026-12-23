/* The pieces that sit around every page: stroke-order writing, the search palette, settings,
   keyboard shortcuts, confetti, passport-stamp celebrations and the daily-goal ring in the header. */

/* ---------- stroke order (Hanzi Writer, with the stroke data stored in data/strokes) ---------- */
const Writer = (() => {
  let list = [];
  let token = 0;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const colors = () => ({ strokeColor: css("--ink"), radicalColor: css("--red"), outlineColor: css("--line"), highlightColor: css("--gold"), drawingColor: css("--red2") });
  const loader = (ch, onLoad, onError) =>
    fetch(`data/strokes/${ch.codePointAt(0).toString(16)}.json`).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(onLoad).catch(onError);
  const done = fn => new Promise(res => fn({ onComplete: res }));

  function mount(el, { size = 110 } = {}) {
    if (!el || !window.HanziWriter) return [];
    const chars = [...el.dataset.zh].filter(c => PY.CJK.test(c));
    el.innerHTML = "";
    const made = chars.map(ch => {
      const cell = document.createElement("span");
      cell.className = "wr-cell";
      cell.style.width = cell.style.height = size + "px";
      el.appendChild(cell);
      const w = HanziWriter.create(cell, ch, {
        width: size, height: size, padding: Math.round(size * .06), showCharacter: true, showOutline: true,
        strokeAnimationSpeed: 1.1, delayBetweenStrokes: 110, strokeFadeDuration: 300, charDataLoader: loader,
        onLoadCharDataError: () => { cell.classList.add("fail"); cell.textContent = ch; },
        ...colors()
      });
      return { w, ch, cell };
    });
    list.push(...made);
    return made;
  }

  async function animate(made) {
    const my = ++token;
    for (const m of made) m.w.hideCharacter();
    for (const m of made) {
      if (my !== token) return;
      m.cell.classList.add("on");
      await done(o => m.w.animateCharacter(o));
      m.cell.classList.remove("on");
    }
  }

  function quiz(made, onAll) {
    token++;
    let k = 0;
    const next = () => {
      if (k >= made.length) return onAll();
      const m = made[k];
      made.forEach((x, i) => x.cell.classList.toggle("on", i === k));
      m.w.quiz({
        showHintAfterMisses: 2, leniency: 1.15,
        onCorrectStroke: () => SFX.tap(),
        onMistake: () => SFX.bad(),
        onComplete: () => { SFX.good(); Progress.bump("writes"); Progress.addPoints(1); k++; setTimeout(next, 450); }
      });
    };
    next();
  }

  function stop() { token++; list.forEach(m => { try { m.w.cancelQuiz(); } catch (e) {} }); list = []; }

  new MutationObserver(() => {
    const c = colors();
    list.forEach(m => Object.entries(c).forEach(([k, v]) => m.w.updateColor(k, v)));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return { mount, animate, quiz, stop };
})();

/* ---------- term page additions ---------- */
function termTools(x) {
  const on = Progress.set("saved").has(x.id);
  const st = SRS.status(SRS.deck()[x.id]);
  return `<div class="term-tools">
    <button type="button" class="save-btn${on ? " on" : ""}" data-save="${x.id}" aria-pressed="${on}">${starIcon}<span>${on ? t("saved") : t("save")}</span></button>
    <span class="st-tag st-${st}" title="${t("yourStatus")}">${t("st_" + st)}</span>
  </div>`;
}

function termFacts(x) {
  const ct = PY.charTones(x.zh, x.pinyin);
  const cells = ct ? ct.map(([c, tone, syl]) => `<span class="tone-cell t${tone}">
      <b lang="zh-CN">${c}</b><span class="pinyin"><span class="t${tone}">${syl}</span></span>${PY.contour(tone, 64, 40)}
      <small>${tone === 5 ? t("tone5") : `${tf("toneN", { n: tone })} · ${t("tone" + tone)}`}</small></span>`).join("")
    : PY.syllables(x.pinyin).filter(s => s.tone).map(s => `<span class="tone-cell t${s.tone}"><span class="pinyin"><span class="t${s.tone}">${s.text}</span></span>${PY.contour(s.tone, 64, 40)}</span>`).join("");
  return `<div class="f-tones"><dt>${t("tones")}</dt><dd class="tone-strip">${cells}</dd></div>
    <div class="f-write"><dt>${t("writing")}</dt><dd>
      <div class="writer-row" id="termWriter" data-zh="${esc(x.zh)}"></div>
      <div class="writer-tools">
        <button type="button" class="ghost-btn" data-wr="animate">${playIcon}${t("animate")}</button>
        <button type="button" class="ghost-btn" data-wr="practice">${brushIcon}${t("practice")}</button>
        <span class="wr-info" id="wrInfo"></span>
      </div>
    </dd></div>`;
}

function termNav(x) {
  const i = TERMS.indexOf(x);
  const prev = TERMS[(i - 1 + TERMS.length) % TERMS.length], next = TERMS[(i + 1) % TERMS.length];
  return `<nav class="term-nav" aria-label="${t("prevTerm")} / ${t("nextTerm")}">
    <a href="#term-${prev.id}" rel="prev" data-nav="prev"><small>${t("prevTerm")}</small><b lang="zh-CN">${prev.zh}</b><span>${tName(prev) === prev.zh ? prev.en : tName(prev)}</span></a>
    <a href="#term-${next.id}" rel="next" data-nav="next"><small>${t("nextTerm")}</small><b lang="zh-CN">${next.zh}</b><span>${tName(next) === next.zh ? next.en : tName(next)}</span></a>
  </nav>`;
}
var playIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>`;
var brushIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5l5 5L10 19c-1.5 1.5-4 2-6.5 1.5C3 18 3.5 15.5 5 14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 6l5 5" stroke="currentColor" stroke-width="1.8"/></svg>`;

let termWriters = [];
function mountTermWriter() {
  const el = document.getElementById("termWriter");
  if (!el) return;
  const n = [...el.dataset.zh].filter(c => PY.CJK.test(c)).length;
  const width = el.clientWidth || 600;
  const size = Math.max(64, Math.min(128, Math.floor((width - (n - 1) * 12) / Math.max(n, 1))));
  termWriters = Writer.mount(el, { size });
  const info = document.getElementById("wrInfo");
  Promise.all(termWriters.map(m => m.w.getCharacterData().catch(() => null))).then(data => {
    const strokes = data.reduce((a, d) => a + (d ? d.strokes.length : 0), 0);
    if (info && strokes) info.textContent = tf("strokesN", { n: strokes });
  });
}

/* ---------- home: word of the day written stroke by stroke ---------- */
let wotdWriters = [];
function mountWotd() {
  const el = document.getElementById("wotdWriter");
  if (!el) return;
  const n = [...el.dataset.zh].filter(c => PY.CJK.test(c)).length;
  const size = Math.min(132, Math.floor(((el.clientWidth || 300) - (n - 1) * 8) / Math.max(n, 1)));
  wotdWriters = Writer.mount(el, { size });
  el.classList.add("ready");
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) Writer.animate(wotdWriters);
  }, { threshold: .5 });
  io.observe(el);
}

/* ---------- confetti: paper scraps and lotus petals in the atlas colours ---------- */
function confetti({ x = .5, y = .35, count = 140, spread = 1 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let cv = document.getElementById("confetti");
  if (!cv) {
    cv = document.createElement("canvas");
    cv.id = "confetti"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
  }
  const ctx = cv.getContext("2d");
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const colors = [css("--red"), css("--red2"), css("--gold"), "#e9c27a", "#f3b9b0", css("--sage"), "#f6e9dd"];
  const W = innerWidth, H = innerHeight;
  confetti.parts = confetti.parts || [];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.1 * spread;
    const v = 7 + Math.random() * 11;
    confetti.parts.push({ x: x * W, y: y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 8, h: 4 + Math.random() * 6,
      r: Math.random() * 6, vr: (Math.random() - .5) * .4, color: colors[(Math.random() * colors.length) | 0], life: 0, max: 120 + Math.random() * 80, petal: Math.random() < .3 });
  }
  if (confetti.running) return;
  confetti.running = true;
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const tick = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    confetti.parts = confetti.parts.filter(p => p.life < p.max && p.y < innerHeight + 40);
    for (const p of confetti.parts) {
      p.life++; p.vy += .28; p.vx *= .985; p.vy *= .985;
      p.x += p.vx + Math.sin(p.life / 9) * .6; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.max - p.life) / 30);
      ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.color;
      if (p.petal) { ctx.beginPath(); ctx.ellipse(0, 0, p.w * .7, p.h * .45, 0, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.scale(1, Math.cos(p.life / 6)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      ctx.restore();
    }
    if (confetti.parts.length) requestAnimationFrame(tick);
    else { confetti.running = false; cv.remove(); }
  };
  requestAnimationFrame(tick);
}

/* ---------- celebrations: a stamp lands, or the daily goal is reached ---------- */
const Cele = (() => {
  const queue = [];
  let showing = false;
  const el = document.createElement("div");
  el.className = "cele"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); el.hidden = true;
  document.body.appendChild(el);
  el.addEventListener("click", () => { location.hash = "passport"; hide(); });
  let tm = 0;
  function hide() { clearTimeout(tm); el.classList.remove("show"); setTimeout(() => { el.hidden = true; showing = false; next(); }, 320); }
  function next() {
    if (showing || !queue.length) return;
    showing = true;
    const item = queue.shift();
    el.innerHTML = item.kind === "goal"
      ? `<span class="st-mark cn"><span class="seal"><span class="glyph" lang="zh-CN">成</span></span></span><span><small>${t("goalDone")}</small><b>${tf("goalDoneText", { g: item.goal })}</b></span>`
      : `${stampMark(item.s)}<span><small>${t("stampNew")}</small><b>${(item.s[state.lang] || item.s.en)[0]}</b><em>${(item.s[state.lang] || item.s.en)[1]}</em></span>`;
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add("show");
    setTimeout(() => SFX.stamp(), 380);
    setTimeout(() => SFX.gong(), 520);
    confetti({ y: .1, count: 80, spread: .8 });
    tm = setTimeout(hide, 4600);
  }
  window.addEventListener("atlas:stamp", e => { queue.push({ kind: "stamp", s: e.detail }); setTimeout(next, 200); });
  window.addEventListener("atlas:goal", e => { queue.push({ kind: "goal", goal: e.detail.goal }); setTimeout(next, 200); });
  return { next };
})();

/* ---------- overlays: one at a time, focus kept inside, Esc closes ---------- */
const Overlay = (() => {
  let cur = null, opener = null;
  function open(html, cls, label, onKey) {
    close(true);
    opener = document.activeElement;
    const o = document.createElement("div");
    o.className = "overlay " + cls;
    o.innerHTML = `<div class="ov-panel" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</div>`;
    document.body.appendChild(o);
    document.body.classList.add("ov-open");
    o.addEventListener("mousedown", e => { if (e.target === o) close(); });
    o.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); return close(); }
      if (e.key === "Tab") {
        const f = [...o.querySelectorAll("button, a[href], input, [tabindex]:not([tabindex='-1'])")].filter(x => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
      onKey && onKey(e);
    });
    cur = o;
    requestAnimationFrame(() => o.classList.add("in"));
    return o;
  }
  function close(silent) {
    if (!cur) return;
    const o = cur;
    cur = null;
    o.classList.remove("in");
    document.body.classList.remove("ov-open");
    setTimeout(() => o.remove(), silent ? 0 : 220);
    if (!silent && opener && opener.focus) opener.focus({ preventScroll: true });
  }
  return { open, close, get current() { return cur; } };
})();

/* ---------- search palette ---------- */
const Palette = (() => {
  let rows = [], sel = 0, o = null;
  const pages = () => [
    ["home", t("nav_home")], ["culture", t("cultTitle")], ["dictionary", t("dictTitle")], ["business", t("bizTitle")],
    ["civilizations", t("civTitle")], ["calendar", t("calTitle")], ["phrases", t("phTitle")], ["translator", t("trTitle")],
    ["learn", t("learnTitle")], ["review", t("flashcards")], ["passport", t("passport")],
    ["name", t("nm_title")], ["silkroad", t("sr_title")], ["speak", t("sp_title")],
    ["play-defense", t("g_defense")], ["play-tones", t("g_tones")], ["play-memory", t("g_memory")], ["play-sprint", t("g_sprint")],
    ["about", t("aboutTitle")], ["faq", t("faqTitle")], ["credits", t("credTitle")]
  ];
  const actions = () => [
    { label: t("act_random"), run: () => { location.hash = "term-" + TERMS[Math.floor(Math.random() * TERMS.length)].id; } },
    { label: t("act_theme"), run: () => document.getElementById("themeBtn").click() },
    ...[["ar", "العربية"], ["zh", "中文"], ["en", "English"]].filter(([l]) => l !== state.lang)
      .map(([l, name]) => ({ label: tf("act_lang", { name }), extra: name, run: () => document.querySelector(`.langs [data-lang="${l}"]`).click() })),
    { label: t("act_sounds"), run: () => { Prefs.set("sfx", !Prefs.get("sfx")); toast(`${t("set_sound")}: ${Prefs.get("sfx") ? "✓" : "✕"}`); } },
    { label: t("act_tones"), run: () => { Prefs.set("tones", !Prefs.get("tones")); toast(`${t("set_tones")}: ${Prefs.get("tones") ? "✓" : "✕"}`); } },
    { label: t("act_settings"), run: () => setTimeout(openSettings, 30) },
    { label: t("act_shortcuts"), run: () => setTimeout(openShortcuts, 30) }
  ];

  function score(q, fields) {
    let best = 0;
    for (const f of fields) {
      if (!f) continue;
      const p = plain(f);
      if (p === q) best = Math.max(best, 3);
      else if (p.startsWith(q)) best = Math.max(best, 2);
      else if (p.includes(q)) best = Math.max(best, 1);
    }
    return best;
  }

  function build(raw) {
    const q = plain(raw.trim());
    const ql = PY.toneless(raw);
    const out = [];
    const pyScore = py => ql && /^[a-z\s']+$/i.test(raw.trim()) ? (PY.toneless(py) === ql ? 3 : PY.toneless(py).startsWith(ql) ? 2 : PY.toneless(py).includes(ql) ? 1 : 0) : 0;
    const words = TERMS.map(x => ({ x, s: q ? Math.max(score(q, [x.zh, x.en, x.ar]), pyScore(x.pinyin)) : 0 }))
      .filter(r => q ? r.s : false).sort((a, b) => b.s - a.s).slice(0, 8);
    const phrases = PHRASES.map(p => ({ p, s: q ? Math.max(score(q, [p.zh, p.en, p.ar]), pyScore(p.py)) : 0 }))
      .filter(r => r.s).sort((a, b) => b.s - a.s).slice(0, 5);
    if (!q) {
      const w = wotd();
      out.push({ group: t("wotd"), html: rowWord(w), run: () => { location.hash = "term-" + w.id; } });
    }
    words.forEach(({ x }) => out.push({ group: t("pal_words"), html: rowWord(x), run: () => { location.hash = "term-" + x.id; } }));
    phrases.forEach(({ p }) => out.push({ group: t("pal_phrases"), html: rowPhrase(p), run: () => { speak(p.zh); state.ph = p.g; location.hash = "phrases"; } }));
    pages().filter(([, label]) => !q || plain(label).includes(q)).slice(0, q ? 6 : 8)
      .forEach(([r, label]) => out.push({ group: t("pal_pages"), html: `<span class="pr-ic">${pageGlyph(r)}</span><span class="pr-main"><b>${label}</b></span><kbd>#${r}</kbd>`, run: () => { location.hash = r; } }));
    actions().filter(a => !q || plain(a.label).includes(q) || (a.extra && plain(a.extra).includes(q)))
      .forEach(a => out.push({ group: t("pal_actions"), html: `<span class="pr-ic">${boltIcon}</span><span class="pr-main"><b>${a.label}</b></span>`, run: a.run }));
    return out;
  }
  const rowWord = x => `<span class="pr-zh" lang="zh-CN">${x.zh}</span><span class="pr-main"><b>${tName(x) === x.zh ? x.en : tName(x)}</b><small>${PY.html(x.pinyin)} · <span lang="ar" dir="rtl">${x.ar}</span></small></span>`;
  const rowPhrase = p => `<span class="pr-zh sm" lang="zh-CN">${p.zh}</span><span class="pr-main"><b>${state.lang === "en" ? p.en : p.ar}</b><small>${PY.html(p.py)}</small></span>`;
  const pageGlyph = r => ({ learn: "学", review: "卡", passport: "印", "play-defense": "城", "play-tones": "调", "play-memory": "对", "play-sprint": "速", culture: "文", dictionary: "词", business: "商", civilizations: "史", calendar: "历", phrases: "语", translator: "译", home: "家", about: "桥", faq: "问", credits: "图" }[r] || "页");

  function draw() {
    const list = o.querySelector(".pal-list");
    const input = o.querySelector("input");
    if (!rows.length) { list.innerHTML = `<p class="pal-empty">${t("pal_empty")}</p>`; input.removeAttribute("aria-activedescendant"); return; }
    let g = "";
    list.innerHTML = rows.map((r, i) => {
      const head = r.group !== g ? `<p class="pal-group" role="presentation">${(g = r.group)}</p>` : "";
      return `${head}<div class="pal-row${i === sel ? " on" : ""}" role="option" id="pal-${i}" aria-selected="${i === sel}" data-i="${i}">${r.html}</div>`;
    }).join("");
    input.setAttribute("aria-activedescendant", "pal-" + sel);
    list.querySelector(".pal-row.on")?.scrollIntoView({ block: "nearest" });
  }

  function run(i) { const r = rows[i]; if (!r) return; Overlay.close(true); SFX.tap(); r.run(); }

  function open() {
    o = Overlay.open(`<div class="pal-search">${searchIcon}<input type="text" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list" placeholder="${esc(t("pal_placeholder"))}" spellcheck="false" autocomplete="off"><kbd>Esc</kbd></div>
      <div class="pal-list" id="palList" role="listbox" aria-label="${esc(t("palette"))}"></div>
      <p class="pal-foot">${t("pal_hint")}</p>`, "pal-ov", t("palette"), e => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(rows.length - 1, sel + 1); draw(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      if (e.key === "Enter") { e.preventDefault(); run(sel); }
    });
    const input = o.querySelector("input");
    input.addEventListener("input", () => { rows = build(input.value); sel = 0; draw(); });
    o.querySelector(".pal-list").addEventListener("click", e => { const r = e.target.closest(".pal-row"); if (r) run(+r.dataset.i); });
    o.querySelector(".pal-list").addEventListener("mousemove", e => {
      const r = e.target.closest(".pal-row");
      if (r && +r.dataset.i !== sel) { sel = +r.dataset.i; o.querySelectorAll(".pal-row").forEach(x => { x.classList.toggle("on", x === r); x.setAttribute("aria-selected", x === r); }); }
    });
    rows = build(""); sel = 0; draw();
    setTimeout(() => input.focus(), 20);
    SFX.tap();
  }
  return { open };
})();
var boltIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`;

/* ---------- settings drawer ---------- */
function openSettings() {
  const p = Prefs.all();
  const sw = (k, label) => `<div class="set-row"><span>${label}</span><button type="button" class="switch" role="switch" aria-checked="${!!p[k]}" data-pref="${k}" aria-label="${esc(label)}"><i></i></button></div>`;
  const seg = (attr, opts, cur, label) => `<div class="seg full" role="group" aria-label="${esc(label)}">${opts.map(([v, l]) =>
    `<button type="button" data-${attr}="${v}" class="${String(cur) === String(v) ? "on" : ""}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join("")}</div>`;
  const html = `<header class="dr-head"><h2>${t("settings")}</h2><button type="button" class="dr-x" data-close aria-label="${t("close")}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <div class="dr-body">
      <section><h3>${t("set_lang")}</h3>${seg("slang", [["ar", "العربية"], ["zh", "中文"], ["en", "English"]], state.lang, t("set_lang"))}</section>
      <section><h3>${t("set_theme")}</h3>${seg("stheme", [["light", t("light")], ["dark", t("dark")]], state.theme, t("set_theme"))}</section>
      <section><h3>${t("set_sound")}</h3>${sw("sfx", t("set_sound"))}</section>
      <section><h3>${t("set_rate")}</h3><div class="rate-row">${seg("srate", [[0.6, t("rate_slow")], [0.8, t("rate_normal")], [1, t("rate_fast")]], p.rate, t("set_rate"))}
        <button type="button" class="speak sm" data-say="你好，欢迎来到埃及" aria-label="${t("test")}">${speakIcon}</button></div></section>
      <section><h3>${t("tones")}</h3>${sw("tones", t("set_tones"))}
        <div class="tone-key">${[1, 2, 3, 4, 5].map(n => `<span class="t${n}">${PY.contour(n, 44, 30)}<small>${n === 5 ? t("tone5") : tf("toneN", { n })}</small></span>`).join("")}</div></section>
      <section><h3>${t("flashcards")}</h3>${sw("pyFront", t("set_pyFront"))}</section>
      <section><h3>${t("goalPick")}</h3>${seg("sgoal", [10, 20, 30, 50].map(g => [g, `${g} · ${t("goal_" + g)}`]), p.goal, t("goalPick"))}</section>
      <section class="dr-reset"><p class="muted">${t("set_local")}</p>
        <button type="button" class="ghost-btn danger" data-reset>${t("set_reset")}</button>
        <div class="reset-confirm" hidden><p>${t("set_resetConfirm")}</p><div><button type="button" class="btn red" data-reset-yes>${t("set_reset")}</button><button type="button" class="ghost-btn" data-reset-no>${t("close")}</button></div></div>
      </section>
    </div>`;
  const o = Overlay.open(html, "drawer-ov", t("settings"));
  const refresh = () => { Overlay.close(true); openSettings(); };
  o.addEventListener("click", e => {
    const el = e.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (d.close !== undefined) return Overlay.close();
    if (d.say) return speak(d.say);
    if (d.pref) { const v = !Prefs.get(d.pref); Prefs.set(d.pref, v); el.setAttribute("aria-checked", v); SFX.tap(); if (d.pref === "pyFront" || d.pref === "tones") softRerender(); return; }
    if (d.slang) { document.querySelector(`.langs [data-lang="${d.slang}"]`).click(); return refresh(); }
    if (d.stheme) { if (state.theme !== d.stheme) document.getElementById("themeBtn").click(); return refresh(); }
    if (d.srate) { Prefs.set("rate", +d.srate); speak("你好"); return refresh(); }
    if (d.sgoal) { Prefs.set("goal", +d.sgoal); SFX.tap(); softRerender(); return refresh(); }
    if (d.reset !== undefined) { o.querySelector(".reset-confirm").hidden = false; el.hidden = true; return o.querySelector("[data-reset-no]").focus(); }
    if (d.resetNo !== undefined) { o.querySelector(".reset-confirm").hidden = true; o.querySelector("[data-reset]").hidden = false; return; }
    if (d.resetYes !== undefined) { Store.clearLearning(); Overlay.close(); toast(t("set_resetDone")); softRerender(); }
  });
  setTimeout(() => o.querySelector(".dr-x").focus(), 20);
}

/* Re-render pages that show learning data, but never interrupt a running game. */
function softRerender() {
  updateRing();
  if (!document.body.dataset.route?.startsWith("play-")) rerender();
}

/* ---------- keyboard shortcuts ---------- */
function openShortcuts() {
  const k = (keys, label) => `<li><span>${keys.map(x => `<kbd>${x}</kbd>`).join(" ")}</span>${label}</li>`;
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  Overlay.open(`<header class="dr-head"><h2>${t("shortcuts")}</h2><button type="button" class="dr-x" data-close aria-label="${t("close")}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <div class="sc-grid">
      <section><h3>${t("sc_anywhere")}</h3><ul>${k([mod, "K"], t("sc_palette"))}${k(["/"], t("sc_palette"))}${k([","], t("settings"))}${k(["?"], t("sc_help"))}${k(["D"], t("sc_theme"))}</ul></section>
      <section><h3>${t("sc_term")}</h3><ul>${k(["←", "→"], t("sc_prevnext"))}${k(["P"], t("sc_play"))}${k(["S"], t("sc_save"))}</ul></section>
      <section><h3>${t("sc_cards")}</h3><ul>${k(["Space"], t("sc_flip"))}${k(["1", "2", "3", "4"], t("sc_grade"))}${k(["P"], t("sc_play"))}</ul></section>
      <section><h3>${t("sc_games")}</h3><ul>${k(["Esc"], t("sc_pause"))}${k(["1", "2", "3", "4"], `${t("g_tones")} · ${t("g_sprint")}`)}${k(["R"], `${t("g_tones")}: ${t("tapToHear")}`)}</ul></section>
    </div>`, "modal-ov", t("shortcuts")).addEventListener("click", e => { if (e.target.closest("[data-close]")) Overlay.close(); });
}

const typing = e => e.target.closest("input, textarea, select, [contenteditable]");
window.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return Overlay.current ? Overlay.close() : Palette.open(); }
  if (Overlay.current || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  const route = document.body.dataset.route;
  if (e.key === "/") { e.preventDefault(); return Palette.open(); }
  if (e.key === ",") { e.preventDefault(); return openSettings(); }
  if (e.key === "?") { e.preventDefault(); return openShortcuts(); }
  if (route?.startsWith("play-")) return;
  if (e.key.toLowerCase() === "d") return document.getElementById("themeBtn").click();
  if (route === "term") {
    const rtl = state.lang === "ar";
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const forward = (e.key === "ArrowRight") !== rtl;
      document.querySelector(`.term-nav [data-nav="${forward ? "next" : "prev"}"]`)?.click();
    }
    if (e.key.toLowerCase() === "p") document.querySelector(".term .speak")?.click();
    if (e.key.toLowerCase() === "s") document.querySelector(".save-btn")?.click();
  }
  if (route === "review") {
    if ((e.key === " " || e.key === "Enter") && !RV.flipped && !e.target.closest("a, button:not([data-flip])")) { e.preventDefault(); flipCard(); }
    else if (e.key === " " && RV.flipped) e.preventDefault();
    if (/^[1-4]$/.test(e.key)) gradeCurrent(+e.key - 1);
    if (e.key.toLowerCase() === "p" && RV.queue[RV.i]) speak(RV.queue[RV.i].zh);
  }
});

/* ---------- header: search button and daily-goal ring ---------- */
function updateRing() {
  const a = document.getElementById("ringBtn");
  if (!a) return;
  const p = Progress.today(), g = Prefs.get("goal");
  a.innerHTML = `${ring(p, g, 38)}<b>${p}</b>`;
  a.setAttribute("aria-label", tf("goalAria", { p, g }));
  a.classList.toggle("full", p >= g);
}
window.addEventListener("atlas:points", updateRing);
document.getElementById("palBtn").addEventListener("click", () => Palette.open());

/* ---------- page hooks ---------- */
/* Resources page: list the libraries and data behind the new features above the photos. */
const LIBS = [
  ["Hanzi Writer 3.7.3", "libs_hw", "MIT", "https://github.com/chanind/hanzi-writer/blob/master/LICENSE", "https://hanziwriter.org"],
  ["hanzi-writer-data 2.0.1 · Make Me a Hanzi", "libs_data", "Arphic Public License", "data/strokes/ARPHICPL.TXT", "https://github.com/chanind/hanzi-writer-data"],
  ["Noto Sans Egyptian Hieroglyphs", "libs_font", "SIL OFL 1.1", "https://openfontlicense.org", "https://fonts.google.com/noto/specimen/Noto+Sans+Egyptian+Hieroglyphs"],
];
{
  const base = routes.credits;
  routes.credits = () => base().replace('<ul class="credits">', `<h2 class="cred-h">${t("libsTitle")}</h2>
    <ul class="credits libs">${LIBS.map(([name, use, lic, licUrl, src]) => `<li><span><b>${esc(name)}</b>
      <small>${t(use)} · <a href="${esc(licUrl)}" target="_blank" rel="noopener">${esc(lic)}</a> · <a href="${esc(src)}" target="_blank" rel="noopener">${t("source")}</a></small></span></li>`).join("")}</ul>
    <h2 class="cred-h">${t("photosTitle")}</h2>
    <ul class="credits">`);
}

Hooks.leave.push(() => { Writer.stop(); termWriters = []; wotdWriters = []; });
Hooks.mount.push((base, route) => {
  Progress.addTo("langs", state.lang);
  Progress.addTo("pages", base);
  if (base === "term") {
    const id = route.slice(5);
    if (TERMS.some(x => x.id === id) && Progress.addTo("seen", id)) Progress.addPoints(1);
    mountTermWriter();
  }
  if (base === "home") mountWotd();
  updateRing();
  const pal = document.getElementById("palBtn");
  pal.setAttribute("aria-label", t("palette"));
  pal.querySelector("span").textContent = t("palette");
});

app.addEventListener("click", e => {
  const el = e.target.closest("[data-save],[data-wr],[data-wotd-replay],[data-open-settings]");
  if (!el) return;
  if (el.dataset.openSettings !== undefined) return openSettings();
  if (el.dataset.wotdReplay !== undefined) { SFX.tap(); return Writer.animate(wotdWriters); }
  if (el.dataset.save) {
    const on = Progress.toggle("saved", el.dataset.save);
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on);
    el.querySelector("span").textContent = on ? t("saved") : t("save");
    on ? SFX.pop() : SFX.tap();
    return toast(on ? t("savedToast") : t("unsavedToast"));
  }
  if (el.dataset.wr === "animate") { SFX.tap(); termWriters.forEach(m => m.w.cancelQuiz()); return Writer.animate(termWriters); }
  if (el.dataset.wr === "practice") {
    const info = document.getElementById("wrInfo");
    if (el.classList.contains("on")) {
      el.classList.remove("on"); el.lastChild.textContent = t("practice");
      termWriters.forEach(m => { m.w.cancelQuiz(); m.w.showCharacter(); m.cell.classList.remove("on"); });
      info.textContent = "";
      return;
    }
    el.classList.add("on"); el.lastChild.textContent = t("stopPractice");
    info.textContent = t("practiceHint");
    Writer.quiz(termWriters, () => {
      el.classList.remove("on"); el.lastChild.textContent = t("practice");
      termWriters.forEach(m => m.cell.classList.remove("on"));
      info.textContent = t("wellWritten");
      Progress.addPoints(2);
      SFX.win(); confetti({ y: .5, count: 90 });
      toast(`${t("wellWritten")} · +${termWriters.length + 2}`);
    });
  }
});
