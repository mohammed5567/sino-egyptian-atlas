/* Learn & Play: study items, the word of the day, the flashcards and the cultural passport. */

/* ---------- study items ---------- */
const deckOf = x => x.section === "business" ? "business" : ["egypt", "bridge"].includes(x.category) ? "egypt" : "culture";
const ITEMS = [
  ...TERMS.map(x => ({ id: x.id, kind: "term", zh: x.zh, py: x.pinyin, en: x.en, ar: x.ar, img: imgOf(x), term: x, deck: deckOf(x) })),
  ...PHRASES.map(p => ({ id: "p:" + p.zh, kind: "phrase", zh: p.zh, py: p.py, en: p.en, ar: p.ar, deck: "phrases" }))
];
const DECKS = ["all", "culture", "egypt", "business", "phrases", "saved"];
const deckItems = d => d === "saved" ? ITEMS.filter(x => x.kind === "term" && Progress.set("saved").has(x.id))
  : d === "all" ? ITEMS.filter(x => x.kind === "term") : ITEMS.filter(x => x.deck === d);

/* Arabic is the bridge language for Chinese readers, English for English readers. */
const gloss = x => state.lang === "en" ? x.en : x.ar;
const gloss2 = x => state.lang === "en" ? x.ar : x.en;
const glossAttrs = text => /[\u0600-\u06ff]/.test(text) ? ' lang="ar" dir="rtl"' : "";

function wotd() {
  let h = 0;
  for (const c of dayKey()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TERMS[h % TERMS.length];
}

const dateLoc = () => state.lang === "zh" ? "zh-CN" : state.lang === "ar" ? "ar-EG" : "en-GB";
const fmtDate = (d, opts = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(d).toLocaleDateString(dateLoc(), { ...opts, numberingSystem: "latn" });

/* ---------- small shared pieces ---------- */
function subHead(title, lead, back = "#learn", backLabel = t("backToLearn")) {
  return `<section class="page-head sub">
    <div class="wrap">
      <a href="${back}" class="back">${backLabel}</a>
      <h1>${title}</h1>
      ${lead ? `<p>${lead}</p>` : ""}
    </div>
  </section>`;
}

function ring(value, max, size = 64, label = "") {
  const r = 26, c = 2 * Math.PI * r;
  const p = Math.min(1, max ? value / max : 0);
  return `<svg class="ring${p >= 1 ? " full" : ""}" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${esc(label || `${value} / ${max}`)}">
    <circle class="r-track" cx="32" cy="32" r="${r}"/>
    <circle class="r-fill" cx="32" cy="32" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 32 32)"/>
  </svg>`;
}

const flame = `<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>`;
const starIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3.1-5.4 3.1 1.2-6L3.3 9.5l6.1-.7z"/></svg>`;

function masteryBar(c, total) {
  const seg = k => c[k] ? `<i class="m-${k}" style="flex:${c[k]}" title="${t("st_" + k)}: ${c[k]}"></i>` : "";
  return `<div class="mastery">
    <div class="m-bar" role="img" aria-label="${["new", "learning", "known", "mastered"].map(k => `${t("st_" + k)} ${c[k]}`).join(", ")}">${total ? seg("mastered") + seg("known") + seg("learning") + seg("new") : ""}</div>
    <ul class="m-legend">${["mastered", "known", "learning", "new"].map(k => `<li><i class="m-${k}"></i>${t("st_" + k)} <b>${c[k]}</b></li>`).join("")}</ul>
  </div>`;
}

/* ---------- home: word of the day and your day ---------- */
function homeToday() {
  const w = wotd();
  const all = deckItems("all");
  const c = SRS.counts(ITEMS);
  const due = c.due + Math.min(SRS.newLeft(), c.new);
  const pts = Progress.today(), goal = Prefs.get("goal");
  return `<section class="today wrap" aria-labelledby="wotdH">
    <article class="wotd">
      <h2 id="wotdH">${sunIcon}${t("wotd")}<time>${fmtDate(new Date(), { day: "numeric", month: "long" })}</time></h2>
      <div class="wotd-body">
        <a href="#term-${w.id}" class="wotd-writer" id="wotdWriter" data-zh="${esc(w.zh)}" aria-label="${esc(w.zh)}"><span lang="zh-CN">${w.zh}</span></a>
        <div class="wotd-text">
          <p class="wotd-py">${PY.html(w.pinyin)}</p>
          <p class="wotd-gloss">${state.lang === "ar" ? w.ar : state.lang === "zh" ? w.ar : w.en}</p>
          <p class="wotd-desc">${L(w.desc)}</p>
          <div class="wotd-actions">
            <button type="button" class="speak sm" data-say="${esc(w.zh)}" aria-label="${t("listen")}">${speakIcon}</button>
            <button type="button" class="ghost-btn" data-wotd-replay>${t("replay")}</button>
            <a href="#term-${w.id}" class="ghost-btn strong">${t("wotdOpen")} ${arrow}</a>
          </div>
        </div>
      </div>
    </article>
    <a href="#passport" class="day-card">
      <h2>${t("yourDay")}</h2>
      <div class="day-row">
        <span class="day-ring">${ring(pts, goal, 88, tf("goalAria", { p: pts, g: goal }))}<b>${pts}<small>/${goal}</small></b></span>
        <ul class="day-stats">
          <li>${flame}<b>${Progress.streak()}</b><span>${t("streak")}</span></li>
          <li><span class="mini-card" aria-hidden="true"></span><b>${due}</b><span>${t("cardsDue")}</span></li>
          <li><span class="mini-stamp" aria-hidden="true">印</span><b>${Object.keys(Stamps.got()).length}/${STAMPS.length}</b><span>${t("visas")}</span></li>
        </ul>
      </div>
      ${weekBars()}
      <span class="day-cta">${t("openPassport")} ${arrow}</span>
    </a>
    <div class="play-card">
      <h2>${gridIcon}${t("learnTeaser")}</h2>
      <a href="#review" class="pc-row"><span class="pc-ic">${GAME_ART.cards}</span><span><b>${t("flashcards")}</b><small>${tf("newToday", { n: SRS.newLeft() })}</small></span>${arrow}</a>
      ${GAMES.map(g => `<a href="#play-${g.id}" class="pc-row"><span class="pc-ic">${GAME_ART[g.id]}</span><span><b>${t("g_" + g.id)}</b><small>${g.bestLabel()}</small></span>${arrow}</a>`).join("")}
    </div>
  </section>`;
}
/* The last seven days as small bars, measured against the daily goal. */
function weekBars() {
  const days = Progress.days(), goal = Prefs.get("goal");
  const out = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date(); d.setDate(d.getDate() - k);
    const p = days[dayKey(d)] || 0;
    out.push(`<li class="${k === 0 ? "now" : ""}${p >= goal ? " met" : ""}" title="${fmtDate(d)}: ${p}"><i style="--h:${Math.min(1, p / goal).toFixed(2)}"></i><small>${state.lang === "ar" ? d.getDate() : d.toLocaleDateString(dateLoc(), { weekday: "narrow" })}</small></li>`);
  }
  return `<div class="week"><small>${t("thisWeek")}</small><ol>${out.join("")}</ol></div>`;
}
var sunIcon = `<svg class="h-ic" viewBox="0 0 24 24" aria-hidden="true"><circle class="fill" cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

/* ---------- Learn & Play hub ---------- */
function viewLearn() {
  const c = SRS.counts(deckItems("all").concat(deckItems("phrases")));
  const due = c.due + Math.min(SRS.newLeft(), c.new);
  const got = Object.keys(Stamps.got()).length;
  const pts = Progress.today(), goal = Prefs.get("goal");
  return `${pageHead(t("learnTitle"), t("learnLead"), "images/shufa.jpg")}
  <section class="wrap page learn">
    <div class="learn-top">
      <a href="#review" class="lcard flash" style="--i:0">
        <span class="lc-deck" aria-hidden="true">
          <span class="lc-c c3"></span><span class="lc-c c2"></span>
          <span class="lc-c c1"><b lang="zh-CN">${wotd().zh}</b><small>${PY.html(wotd().pinyin)}</small></span>
        </span>
        <span class="lc-text">
          <b>${t("flashcards")}</b>
          <span>${t("flashLead")}</span>
          ${masteryBar(c, deckItems("all").length + deckItems("phrases").length)}
          <em>${due ? `${t("reviewNow")} · ${due}` : t("reviewNow")} ${arrow}</em>
        </span>
      </a>
      <a href="#passport" class="lcard pass" style="--i:1">
        <span class="pp-cover" aria-hidden="true">
          <svg class="logo" viewBox="0 0 64 60">${document.querySelector(".topbar .logo").innerHTML}</svg>
          <small><span>PASSPORT</span><span lang="zh-CN">护照</span><span lang="ar" dir="rtl">جواز سفر</span></small>
        </span>
        <span class="lc-text">
          <b>${t("passport")}</b>
          <span>${t("passportLead")}</span>
          <span class="pp-line"><span class="day-ring sm">${ring(pts, goal, 54)}<b>${pts}</b></span><span><b>${tf("stampsOf", { n: got, m: STAMPS.length })}</b><small>${flame} ${Progress.streak()} · ${t("streak")}</small></span></span>
          <em>${t("openPassport")} ${arrow}</em>
        </span>
      </a>
    </div>
    <div class="sec-head"><h2>${t("games")}</h2><p>${t("gamesLead")}</p></div>
    <div class="games4">${GAMES.map((g, i) => `<a href="#play-${g.id}" class="gcard g-${g.id}" style="--i:${i}">
      <span class="g-art">${GAME_ART[g.id]}</span>
      <span class="g-text"><b>${t("g_" + g.id)}</b><span>${t("g_" + g.id + "_sub")}</span>
      <em><span>${g.bestLabel()}</span><span class="g-play">${t("play")} ${arrow}</span></em></span>
    </a>`).join("")}</div>
  </section>`;
}

/* ---------- flashcards ---------- */
const RV = { queue: [], i: 0, flipped: false, done: 0 };

function deckChips(active, attr, withBadges) {
  return `<div class="chips deck-chips" role="group" aria-label="${t("flashcards")}">${DECKS.map(d => {
    let badge = "";
    if (withBadges) {
      const items = deckItems(d);
      const c = SRS.counts(items);
      const n = c.due + Math.min(SRS.newLeft(), c.new);
      badge = n ? `<i>${n}</i>` : "";
    }
    return `<button type="button" class="chip${active === d ? " on" : ""}" data-${attr}="${d}" aria-pressed="${active === d}">${d === "saved" ? starIcon : ""}${t("deck_" + d)}${badge}</button>`;
  }).join("")}</div>`;
}

function viewReview() {
  const deck = Prefs.get("deck"), mode = Prefs.get("mode");
  const items = deckItems(deck);
  return `${subHead(t("reviewTitle"), t("reviewLead"))}
  <section class="wrap page review">
    ${deckChips(deck, "rvdeck", true)}
    <div class="rv-modes">
      <div class="seg" role="group" aria-label="${t("mode_read")} / ${t("mode_listen")} / ${t("mode_recall")}">${["read", "listen", "recall"].map(m =>
        `<button type="button" data-rvmode="${m}" class="${mode === m ? "on" : ""}" aria-pressed="${mode === m}">${t("mode_" + m)}</button>`).join("")}</div>
      <span class="muted">${t("modeHint_" + mode)}</span>
    </div>
    ${masteryBar(SRS.counts(items), items.length)}
    <div id="fcStage" class="fc-stage" aria-live="polite"></div>
  </section>`;
}

function startReview() {
  RV.queue = SRS.queue(deckItems(Prefs.get("deck")));
  RV.i = 0; RV.flipped = false; RV.done = 0;
  drawCard();
}

function cardFront(x, mode) {
  if (mode === "listen") return `<button type="button" class="fc-listen" data-say="${esc(x.zh)}" aria-label="${t("tapToHear")}">${speakIcon}</button>
    <p class="fc-prompt">${t("whatMeans")}</p>`;
  if (mode === "recall") return `<p class="fc-gloss big"${glossAttrs(gloss(x))}>${gloss(x)}</p>
    <p class="fc-gloss2"${glossAttrs(gloss2(x))}>${gloss2(x)}</p><p class="fc-prompt">${t("howWrite")}</p>`;
  return `<b class="fc-zh${x.zh.length > 5 ? " long" : ""}" lang="zh-CN">${x.zh}</b>
    ${Prefs.get("pyFront") ? `<p class="fc-py">${PY.html(x.py)}</p>` : ""}
    <p class="fc-prompt">${t("whatMeans")}</p>`;
}

function cardBack(x) {
  const ex = x.term && x.term.example;
  return `${x.img ? `<div class="fc-img">${photo(x.img, "", x.zh.charAt(0))}</div>` : ""}
    <div class="fc-back-body">
      <div class="fc-zh-row"><b class="fc-zh sm${x.zh.length > 5 ? " long" : ""}" lang="zh-CN">${x.zh}</b>
        <button type="button" class="speak sm" data-say="${esc(x.zh)}" aria-label="${t("listen")}">${speakIcon}</button></div>
      <p class="fc-py">${PY.html(x.py)}</p>
      <p class="fc-gloss"${glossAttrs(gloss(x))}>${gloss(x)}</p>
      <p class="fc-gloss2"${glossAttrs(gloss2(x))}>${gloss2(x)}</p>
      ${ex ? `<p class="fc-ex"><span lang="zh-CN">${ex.zh}</span><small>${state.lang === "en" ? ex.en : ex.ar}</small></p>` : ""}
      ${x.kind === "term" ? `<a href="#term-${x.id}" class="fc-more">${t("explore")} ${arrow}</a>` : ""}
    </div>`;
}

function drawCard() {
  const stage = document.getElementById("fcStage");
  if (!stage) return;
  const items = deckItems(Prefs.get("deck"));
  if (RV.i >= RV.queue.length) {
    const nd = SRS.nextDue(items);
    const empty = !RV.done;
    stage.innerHTML = `<div class="fc-done">
      <span class="fc-done-seal" aria-hidden="true">${empty ? "空" : "成"}</span>
      <h2>${empty ? (Prefs.get("deck") === "saved" && !items.length ? t("deck_saved") : t("emptyDeck")) : t("doneTitle")}</h2>
      ${empty && Prefs.get("deck") === "saved" && !items.length ? `<p>${t("emptySaved")}</p>` : ""}
      ${RV.done ? `<p>${tf("doneCount", { n: RV.done })}</p>` : ""}
      ${nd ? `<p class="muted">${tf("nextCard", { when: whenLabel(nd) })}</p>` : ""}
      <div class="fc-done-actions"><a href="#learn" class="btn red">${t("backToLearn")}</a><a href="#play-sprint" class="ghost-btn strong">${t("g_sprint")} ${arrow}</a></div>
    </div>`;
    if (RV.done) { SFX.win(); confetti({ y: .4 }); }
    return;
  }
  const x = RV.queue[RV.i];
  const mode = Prefs.get("mode");
  const card = SRS.deck()[x.id];
  const st = SRS.status(card);
  stage.innerHTML = `<div class="fc-meta"><span>${RV.i + 1} / ${RV.queue.length}</span><span class="st-tag st-${st}">${t("st_" + st)}</span></div>
    <div class="fc${RV.flipped ? " flipped" : ""}" id="fc">
      <div class="fc-inner">
        <button type="button" class="fc-face fc-front" data-flip aria-label="${t("showAnswer")}" ${RV.flipped ? 'tabindex="-1" aria-hidden="true"' : ""}><span class="fc-front-in">${cardFront(x, mode)}</span></button>
        <div class="fc-face fc-back" ${RV.flipped ? "" : 'aria-hidden="true"'}>${cardBack(x)}</div>
      </div>
    </div>
    <div class="fc-actions">${RV.flipped ? gradeButtons(card) : `<button type="button" class="btn red wide" data-flip>${t("showAnswer")} <kbd>Space</kbd></button>`}</div>
    <p class="fc-keys">${t("keysReview")}</p>`;
  if (mode === "listen" && !RV.flipped) setTimeout(() => speak(x.zh), 250);
}

function gradeButtons(card) {
  return `<div class="grades">${["again", "hard", "good", "easy"].map((g, q) =>
    `<button type="button" class="grade g-${g}" data-grade="${q}"><b>${t("g_" + g)}</b><small>${t("gh_" + g)}</small><span>${ivLabel(SRS.next(card, q))}</span><kbd>${q + 1}</kbd></button>`).join("")}</div>`;
}

function flipCard() {
  if (RV.flipped || RV.i >= RV.queue.length) return;
  RV.flipped = true;
  SFX.flip();
  const fc = document.getElementById("fc");
  if (!fc) return;
  fc.classList.add("flipped");
  fc.querySelector(".fc-front").setAttribute("tabindex", "-1");
  fc.querySelector(".fc-front").setAttribute("aria-hidden", "true");
  fc.querySelector(".fc-back").removeAttribute("aria-hidden");
  const x = RV.queue[RV.i];
  document.querySelector(".fc-actions").innerHTML = gradeButtons(SRS.deck()[x.id]);
  if (Prefs.get("mode") !== "listen") speak(x.zh);
  document.querySelector(".grade.g-good")?.focus({ preventScroll: true });
}

function gradeCurrent(q) {
  if (!RV.flipped) return;
  const x = RV.queue[RV.i];
  SRS.grade(x.id, q);
  RV.done++;
  Progress.addPoints(1);
  if (q === 0) { SFX.bad(); RV.queue.push(x); } else if (q >= 2) SFX.good(); else SFX.tap();
  RV.i++; RV.flipped = false;
  drawCard();
  document.querySelector("#fc")?.classList.add("deal");
}

/* ---------- the passport ---------- */
function passportNo() {
  let n = Store.read("passNo", null);
  if (!n) n = Store.write("passNo", "SEA" + String(Math.floor(Math.random() * 1e6)).padStart(6, "0"));
  return n;
}

function heatmap() {
  const days = Progress.days(), goal = Prefs.get("goal");
  const end = new Date(); end.setHours(0, 0, 0, 0);
  const start = new Date(end); start.setDate(start.getDate() - (20 * 7 - 1) - start.getDay());
  const cells = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const p = days[dayKey(d)] || 0;
    const lvl = !p ? 0 : p >= goal ? 4 : p >= goal * .5 ? 3 : p >= goal * .25 ? 2 : 1;
    cells.push(`<i class="h${lvl}" title="${fmtDate(d)}: ${p}"></i>`);
  }
  return `<div class="heat" role="img" aria-label="${t("activity")}">${cells.join("")}</div>
    <div class="heat-legend"><span>${t("less")}</span>${[0, 1, 2, 3, 4].map(l => `<i class="h${l}"></i>`).join("")}<span>${t("more")}</span></div>`;
}

function stampMark(s) {
  if (s.kind === "both") return `<span class="st-mark both"><span class="cart"><span class="glyph eg">${s.g}</span></span><span class="seal"><span class="glyph">${s.g2}</span></span></span>`;
  return s.kind === "eg"
    ? `<span class="st-mark eg"><span class="cart"><span class="glyph eg">${s.g}</span></span></span>`
    : `<span class="st-mark cn"><span class="seal"><span class="glyph" lang="zh-CN">${s.g}</span></span></span>`;
}

function viewPassport() {
  const got = Stamps.got();
  const st = Progress.stats();
  const seen = Progress.set("seen").size;
  const known = Object.values(SRS.deck()).filter(c => c.interval >= 7).length;
  const pts = Progress.today(), goal = Prefs.get("goal");
  const firstDay = Object.keys(Progress.days()).sort()[0];
  const issued = firstDay ? fmtDate(firstDay + "T12:00") : fmtDate(new Date());
  const no = passportNo();
  const mrz = `P<SEA<<TRAVELLER<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
  const mrz2 = `${no}<<${String(seen).padStart(2, "0")}${String(Object.keys(got).length).padStart(2, "0")}${dayKey().replace(/-/g, "").slice(2)}<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
  const rot = i => [-7, 4, -3, 6, -5, 2, -8, 5][i % 8];
  return `${subHead(t("passTitle"), t("passLead"))}
  <section class="wrap page passport">
    <div class="booklet">
      <div class="bk-page bk-id">
        <div class="bk-title"><svg class="logo" viewBox="0 0 64 60" aria-hidden="true">${document.querySelector(".topbar .logo").innerHTML}</svg>
          <span><b>Sino-Egyptian Cultural Atlas</b><small lang="zh-CN">中埃文化之桥 · <span lang="ar">أطلس الثقافة المصرية الصينية</span></small></span></div>
        <div class="bk-holder">
          <div class="bk-photo" aria-hidden="true"><span class="day-ring lg">${ring(pts, goal, 132)}<b>${pts}<small>/${goal}</small></b></span><small>${t("todayGoal")}</small></div>
          <dl class="bk-fields">
            <div><dt>${t("holder")}</dt><dd>${t("traveller")}</dd></div>
            <div><dt>${t("passNo")}</dt><dd class="mono">${no}</dd></div>
            <div><dt>${t("issued")}</dt><dd>${issued}</dd></div>
            <div><dt>${t("streak")}</dt><dd>${flame} ${Progress.streak()}</dd></div>
          </dl>
        </div>
        <ul class="bk-stats">
          <li><b>${seen}<small>/${TERMS.length}</small></b><span>${t("explored")}</span></li>
          <li><b>${known}</b><span>${t("wordsKnown")}</span></li>
          <li><b>${st.writes || 0}</b><span>${t("written")}</span></li>
          <li><b>${st.listens || 0}</b><span>${t("listened")}</span></li>
          <li><b>${st.gamesPlayed || 0}</b><span>${t("gamesPlayed")}</span></li>
        </ul>
        <div class="mrz" aria-hidden="true">${esc(mrz)}<br>${esc(mrz2)}</div>
      </div>
      <div class="bk-page bk-visas">
        <h2>${t("visas")} <span>${tf("stampsOf", { n: Object.keys(got).length, m: STAMPS.length })}</span></h2>
        <ul class="stamps">${STAMPS.map((s, i) => {
          const [title, desc] = s[state.lang] || s.en;
          const on = !!got[s.id];
          return `<li class="stamp ${s.kind} ${on ? "got" : "locked"}" style="--r:${rot(i)}deg;--i:${i}" tabindex="0" aria-label="${esc(title)}. ${esc(desc)}. ${on ? esc(tf("stampedOn", { date: fmtDate(got[s.id]) })) : t("locked")}">
            ${stampMark(s)}
            <b>${title}</b><small>${on ? tf("stampedOn", { date: fmtDate(got[s.id], { day: "numeric", month: "short" }) }) : desc}</small>
          </li>`;
        }).join("")}</ul>
      </div>
    </div>
    <div class="pp-bottom">
      <div class="pp-activity"><h2>${t("activity")}</h2>${heatmap()}</div>
      <div class="pp-goal"><h2>${t("goalPick")}</h2>
        <div class="goal-opts" role="radiogroup" aria-label="${t("goalPick")}">${[10, 20, 30, 50].map(g =>
          `<button type="button" role="radio" aria-checked="${goal === g}" class="${goal === g ? "on" : ""}" data-goal="${g}"><b>${g}</b><span>${t("goal_" + g)}</span></button>`).join("")}</div>
        <button type="button" class="ghost-btn" data-open-settings>${t("settings")}</button>
      </div>
    </div>
  </section>`;
}

/* ---------- routes ---------- */
Object.assign(routes, { learn: viewLearn, review: viewReview, passport: viewPassport });
Object.assign(NAV_OF, { learn: "learn", review: "learn", passport: "learn" });

Hooks.mount.push(base => {
  if (base === "review") startReview();
  /* On narrow screens the heatmap scrolls: open it on the most recent weeks. */
  if (base === "passport") document.querySelectorAll(".heat").forEach(h => (h.scrollLeft = h.scrollWidth));
});

app.addEventListener("click", e => {
  const el = e.target.closest("[data-flip],[data-grade],[data-rvdeck],[data-rvmode],[data-goal]");
  if (!el) return;
  if (el.dataset.flip !== undefined) return flipCard();
  if (el.dataset.grade !== undefined) return gradeCurrent(+el.dataset.grade);
  if (el.dataset.rvdeck) { Prefs.set("deck", el.dataset.rvdeck); SFX.tap(); return rerender(); }
  if (el.dataset.rvmode) { Prefs.set("mode", el.dataset.rvmode); SFX.tap(); return rerender(); }
  if (el.dataset.goal) { Prefs.set("goal", +el.dataset.goal); SFX.tap(); rerender(); }
});

/* Re-render the current page and keep the scroll position. */
function rerender() { const y = scrollY; render(); scrollTo(0, y); }
