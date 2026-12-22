/* Everything the learner does is kept on this device (localStorage): preferences, daily points,
   stamps in the cultural passport and the spaced-repetition schedule of the flashcards. */
const Store = (() => {
  const P = "atlas.";
  const mem = {};
  const read = (name, fallback) => {
    try { const v = localStorage.getItem(P + name); return v === null ? (name in mem ? mem[name] : fallback) : JSON.parse(v); }
    catch (e) { return name in mem ? mem[name] : fallback; }
  };
  const write = (name, value) => {
    mem[name] = value;
    try { localStorage.setItem(P + name, JSON.stringify(value)); } catch (e) {}
    return value;
  };
  const update = (name, fallback, fn) => write(name, fn(read(name, fallback)));
  const clearLearning = () => {
    try { Object.keys(localStorage).filter(k => k.startsWith(P) && k !== P + "prefs").forEach(k => localStorage.removeItem(k)); } catch (e) {}
    Object.keys(mem).filter(k => k !== "prefs").forEach(k => delete mem[k]);
  };
  return { read, write, update, clearLearning };
})();

/* ---------- preferences ---------- */
const PREF_DEFAULTS = { sfx: true, rate: 0.8, tones: true, goal: 20, pyFront: false, deck: "all", mode: "read", gameDeck: "all" };
const Prefs = {
  get: k => ({ ...PREF_DEFAULTS, ...Store.read("prefs", {}) })[k],
  all: () => ({ ...PREF_DEFAULTS, ...Store.read("prefs", {}) }),
  set(k, v) {
    Store.update("prefs", {}, p => ({ ...p, [k]: v }));
    Prefs.apply();
    window.dispatchEvent(new CustomEvent("atlas:prefs", { detail: { k, v } }));
  },
  apply() { document.documentElement.dataset.tones = Prefs.get("tones") ? "on" : "off"; }
};
Prefs.apply();

/* ---------- days, points and the daily goal ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const Progress = {
  days: () => Store.read("days", {}),
  today: () => Progress.days()[dayKey()] || 0,

  addPoints(n) {
    if (!n) return;
    const goal = Prefs.get("goal");
    const before = Progress.today();
    Store.update("days", {}, d => ({ ...d, [dayKey()]: (d[dayKey()] || 0) + n }));
    if (before < goal && before + n >= goal) {
      Progress.bump("goalsMet");
      window.dispatchEvent(new CustomEvent("atlas:goal", { detail: { goal } }));
    }
    window.dispatchEvent(new CustomEvent("atlas:points"));
    Stamps.check();
  },

  streak() {
    const d = Progress.days();
    const day = new Date();
    if (!d[dayKey(day)]) day.setDate(day.getDate() - 1);
    let n = 0;
    while (d[dayKey(day)]) { n++; day.setDate(day.getDate() - 1); }
    return n;
  },

  stats: () => Store.read("stats", {}),
  bump(k, n = 1) { Store.update("stats", {}, s => ({ ...s, [k]: (s[k] || 0) + n })); Stamps.check(); },
  best(k, v) {
    const old = Progress.stats()[k] || 0;
    if (v > old) Store.update("stats", {}, s => ({ ...s, [k]: v }));
    Stamps.check();
    return v > old;
  },
  /* Lower is better (memory-match moves). */
  low(k, v) {
    const old = Progress.stats()[k];
    if (old === undefined || v < old) Store.update("stats", {}, s => ({ ...s, [k]: v }));
    Stamps.check();
    return old === undefined || v < old;
  },

  set: name => new Set(Store.read("set." + name, [])),
  addTo(name, id) {
    const s = Progress.set(name);
    if (s.has(id)) return false;
    s.add(id);
    Store.write("set." + name, [...s]);
    Stamps.check();
    return true;
  },
  toggle(name, id) {
    const s = Progress.set(name);
    const on = !s.has(id);
    on ? s.add(id) : s.delete(id);
    Store.write("set." + name, [...s]);
    Stamps.check();
    return on;
  }
};

/* ---------- the cultural passport ----------
   Egyptian milestones are stamped as cartouches with a hieroglyph,
   Chinese ones as square seals with a character, and the bridge as both. */
const STAMPS = [
  { id: "firstStep", kind: "cn", g: "启", test: s => s.seen.size >= 1,
    en: ["First step", "Open your first word"], zh: ["第一步", "打开第一个词"], ar: ["الخطوة الأولى", "افتح أول كلمة"] },
  { id: "nile", kind: "eg", g: "\u{13216}", test: s => s.allSeen(t => t.category === "egypt"),
    en: ["Land of the Nile", "Explore every Egypt word"], zh: ["尼罗河之地", "看完所有埃及词语"], ar: ["أرض النيل", "استكشف كل كلمات مصر"] },
  { id: "dragon", kind: "cn", g: "龙", test: s => s.allSeen(t => t.section === "culture" && !["egypt", "bridge"].includes(t.category)),
    en: ["Path of the dragon", "Explore every Chinese culture word"], zh: ["龙之路", "看完所有中国文化词语"], ar: ["درب التنين", "استكشف كل كلمات الثقافة الصينية"] },
  { id: "business", kind: "cn", g: "商", test: s => s.allSeen(t => t.section === "business"),
    en: ["Open for business", "Explore every work and business word"], zh: ["开张大吉", "看完所有工作与商务词语"], ar: ["جاهز للعمل", "استكشف كل كلمات العمل والأعمال"] },
  { id: "bridge", kind: "both", g: "\u{132F9}", g2: "桥", test: s => s.allSeen(() => true),
    en: ["Bridge builder", "Explore every word in the atlas"], zh: ["架桥人", "看完图谱里的所有词语"], ar: ["باني الجسور", "استكشف كل كلمات الأطلس"] },
  { id: "scarab", kind: "eg", g: "\u{131A3}", test: s => s.pages.has("civilizations"),
    en: ["Time traveller", "Walk the timeline of both civilizations"], zh: ["时间旅人", "浏览两大文明的时间线"], ar: ["مسافر عبر الزمن", "تجوّل في خط زمن الحضارتين"] },
  { id: "sun", kind: "eg", g: "\u{131F3}", test: s => s.pages.has("calendar"),
    en: ["Festival planner", "Open the cultural calendar"], zh: ["节日规划师", "打开文化日历"], ar: ["منظّم الأعياد", "افتح التقويم الثقافي"] },
  { id: "tongues", kind: "eg", g: "\u{1308B}", test: s => s.langs.size >= 3,
    en: ["Three tongues", "Read the atlas in all three languages"], zh: ["三种语言", "用三种语言浏览图谱"], ar: ["ثلاث ألسنة", "اقرأ الأطلس باللغات الثلاث"] },
  { id: "voice", kind: "cn", g: "声", test: s => (s.st.listens || 0) >= 1,
    en: ["First sound", "Listen to a Chinese word"], zh: ["第一声", "听一个中文词"], ar: ["أول صوت", "استمع إلى كلمة صينية"] },
  { id: "ear", kind: "cn", g: "耳", test: s => (s.st.listens || 0) >= 50,
    en: ["Good ear", "Listen 50 times"], zh: ["好耳朵", "收听50次"], ar: ["أذن موسيقية", "استمع 50 مرة"] },
  { id: "card", kind: "cn", g: "习", test: s => (s.st.reviews || 0) >= 1,
    en: ["First card", "Review a flashcard"], zh: ["第一张卡", "复习一张卡片"], ar: ["أول بطاقة", "راجع بطاقة واحدة"] },
  { id: "memory", kind: "eg", g: "\u{13080}", test: s => (s.st.reviews || 0) >= 100,
    en: ["Eye of Horus", "Review 100 flashcards"], zh: ["荷鲁斯之眼", "复习100张卡片"], ar: ["عين حورس", "راجع 100 بطاقة"] },
  { id: "known", kind: "cn", g: "熟", test: s => s.known >= 10,
    en: ["Well known", "Know 10 words for a week or more"], zh: ["熟能生巧", "牢记10个词一周以上"], ar: ["الممارسة تصنع الإتقان", "احفظ 10 كلمات لأسبوع أو أكثر"] },
  { id: "brush", kind: "cn", g: "笔", test: s => (s.st.writes || 0) >= 1,
    en: ["First brushstroke", "Write a character stroke by stroke"], zh: ["第一笔", "一笔一笔写一个汉字"], ar: ["أول ضربة فرشاة", "اكتب حرفًا ضربة بضربة"] },
  { id: "scribe", kind: "eg", g: "\u{133DE}", test: s => (s.st.writes || 0) >= 15,
    en: ["Royal scribe", "Write 15 characters"], zh: ["皇家书吏", "写15个汉字"], ar: ["الكاتب الملكي", "اكتب 15 حرفًا"] },
  { id: "wall", kind: "cn", g: "墙", test: s => (s.st.bestDefense || 0) >= 300,
    en: ["Wall defender", "Score 300 in Wall Defense"], zh: ["长城卫士", "守城游戏得300分"], ar: ["حارس السور", "اجمع 300 نقطة في الدفاع عن السور"] },
  { id: "pitch", kind: "cn", g: "调", test: s => (s.st.bestTones || 0) >= 10,
    en: ["Perfect pitch", "Get 10 of 10 in Tone Sniper"], zh: ["完美音准", "声调狙击10题全对"], ar: ["أذن مطلقة", "احصل على 10 من 10 في قنّاص النغمات"] },
  { id: "match", kind: "cn", g: "对", test: s => s.st.bestMemory !== undefined && s.st.bestMemory <= 12,
    en: ["Sharp memory", "Clear Memory Match in 12 moves or fewer"], zh: ["过目不忘", "12步内完成记忆配对"], ar: ["ذاكرة حادة", "أنهِ لعبة الذاكرة في 12 حركة أو أقل"] },
  { id: "falcon", kind: "eg", g: "\u{13143}", test: s => (s.st.bestSprint || 0) >= 15,
    en: ["Swift as a falcon", "Get 15 right in Speed Sprint"], zh: ["快如猎鹰", "极速冲刺答对15题"], ar: ["سريع كالصقر", "أجب 15 إجابة صحيحة في سباق السرعة"] },
  { id: "collector", kind: "cn", g: "藏", test: s => s.saved >= 10,
    en: ["Collector", "Save 10 words"], zh: ["收藏家", "收藏10个词"], ar: ["جامع الكلمات", "احفظ 10 كلمات"] },
  { id: "flame", kind: "cn", g: "火", test: s => s.streak >= 3,
    en: ["Three-day flame", "Learn three days in a row"], zh: ["三日之火", "连续学习三天"], ar: ["شعلة الأيام الثلاثة", "تعلّم ثلاثة أيام متتالية"] },
  { id: "djed", kind: "eg", g: "\u{132BD}", test: s => s.streak >= 7,
    en: ["Steady as the djed", "Learn seven days in a row"], zh: ["稳如杰德柱", "连续学习七天"], ar: ["ثابت كعمود جد", "تعلّم سبعة أيام متتالية"] },
  { id: "goal", kind: "cn", g: "成", test: s => (s.st.goalsMet || 0) >= 1,
    en: ["Goal reached", "Reach your daily goal"], zh: ["目标达成", "完成每日目标"], ar: ["تحقق الهدف", "حقّق هدفك اليومي"] }
];

const Stamps = {
  got: () => Store.read("stamps", {}),
  snapshot() {
    const seen = Progress.set("seen");
    const deck = Store.read("srs", {});
    return {
      seen, pages: Progress.set("pages"), langs: Progress.set("langs"), st: Progress.stats(),
      saved: Progress.set("saved").size, streak: Progress.streak(),
      known: Object.values(deck).filter(c => c.interval >= 7).length,
      allSeen: f => { const list = TERMS.filter(f); return list.length > 0 && list.every(t => seen.has(t.id)); }
    };
  },
  check() {
    if (Stamps.busy) return;
    Stamps.busy = true;
    try {
      const got = Stamps.got();
      const s = Stamps.snapshot();
      const fresh = STAMPS.filter(x => !got[x.id] && x.test(s));
      if (!fresh.length) return;
      const now = Date.now();
      Store.write("stamps", { ...got, ...Object.fromEntries(fresh.map(x => [x.id, now])) });
      fresh.forEach(x => window.dispatchEvent(new CustomEvent("atlas:stamp", { detail: x })));
    } finally { Stamps.busy = false; }
  }
};

/* ---------- spaced repetition (a light take on SM-2) ----------
   "Again" brings a card back in a minute; Hard, Good and Easy push it further each time you remember it. */
const SRS = (() => {
  const MIN = 6e4, DAY = 864e5;
  const NEW_PER_DAY = 10;
  const fresh = () => ({ ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, seen: 0 });
  const deck = () => Store.read("srs", {});

  function next(card, q) {
    const c = card || fresh();
    if (q === 0) return 0;
    if (c.reps === 0) return [0, 1, 1, 3][q];
    if (c.reps === 1) return [0, 2, 3, 6][q];
    return Math.max(c.interval + 1, Math.round(c.interval * [0, 1.2, c.ease, c.ease * 1.3][q]));
  }

  function grade(id, q) {
    const d = deck();
    const c = { ...fresh(), ...(d[id] || {}) };
    const wasNew = !c.seen;
    const interval = next(c, q);
    if (q === 0) { c.reps = 0; c.lapses++; c.ease = Math.max(1.3, c.ease - .2); }
    else { c.reps++; if (q === 1) c.ease = Math.max(1.3, c.ease - .15); if (q === 3) c.ease += .15; }
    c.interval = interval;
    c.due = Date.now() + (interval ? interval * DAY : MIN);
    c.seen = c.seen || Date.now();
    Store.write("srs", { ...d, [id]: c });
    if (wasNew) Store.update("srsNew", {}, n => ({ ...n, [dayKey()]: (n[dayKey()] || 0) + 1 }));
    Progress.bump("reviews");
    return c;
  }

  const status = c => !c || !c.seen ? "new" : c.interval >= 21 ? "mastered" : c.interval >= 7 ? "known" : "learning";
  const newLeft = () => Math.max(0, NEW_PER_DAY - (Store.read("srsNew", {})[dayKey()] || 0));

  function queue(items) {
    const d = deck(), now = Date.now();
    const due = items.filter(x => d[x.id]?.seen && d[x.id].due <= now).sort((a, b) => d[a.id].due - d[b.id].due);
    const fresh = items.filter(x => !d[x.id]?.seen).slice(0, newLeft());
    return [...due, ...fresh];
  }

  function counts(items) {
    const d = deck(), now = Date.now();
    const out = { new: 0, learning: 0, known: 0, mastered: 0, due: 0 };
    for (const x of items) { out[status(d[x.id])]++; if (d[x.id]?.seen && d[x.id].due <= now) out.due++; }
    return out;
  }

  const nextDue = items => {
    const d = deck();
    const times = items.map(x => d[x.id]).filter(c => c?.seen).map(c => c.due);
    return times.length ? Math.min(...times) : null;
  };

  return { next, grade, status, newLeft, queue, counts, nextDue, deck, NEW_PER_DAY };
})();
