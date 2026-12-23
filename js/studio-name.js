/* Your name in hieroglyphs and in Chinese.
   Hieroglyphs: the one-consonant signs that museums use to spell modern names by sound.
   Chinese: the usual transliteration for common names, otherwise a syllable-by-syllable one. */

const SIGNS = {
  a: ["\u{1313F}", "vulture", "秃鹫", "نسر"],
  b: ["\u{130C0}", "foot", "脚", "قدم"],
  k: ["\u{133A1}", "basket", "篮子", "سلة"],
  d: ["\u{130A7}", "hand", "手", "يد"],
  i: ["\u{131CB}", "reed", "芦苇", "بوصة"],
  f: ["\u{13191}", "horned viper", "角蝰", "أفعى مقرنة"],
  g: ["\u{133BC}", "jar stand", "罐架", "حامل جرة"],
  h: ["\u{13254}", "courtyard", "庭院", "فناء"],
  hh: ["\u{1339B}", "twisted flax", "亚麻绳", "فتيل كتان"],
  j: ["\u{13193}", "cobra", "眼镜蛇", "كوبرا"],
  l: ["\u{130ED}", "lion", "狮子", "أسد"],
  m: ["\u{13153}", "owl", "猫头鹰", "بومة"],
  n: ["\u{13216}", "water", "水", "ماء"],
  w: ["\u{13171}", "quail chick", "鹌鹑雏", "فرخ سمان"],
  p: ["\u{132AA}", "stool", "凳子", "مقعد"],
  q: ["\u{1320E}", "hill", "山坡", "تل"],
  r: ["\u{1308B}", "mouth", "嘴", "فم"],
  s: ["\u{132F4}", "folded cloth", "折布", "قماش مطوي"],
  t: ["\u{133CF}", "bread", "面包", "رغيف"],
  y: ["\u{131CC}", "two reeds", "双芦苇", "بوصتان"],
  z: ["\u{13283}", "door bolt", "门闩", "مزلاج"],
  sh: ["\u{13219}", "pool", "水池", "بركة"],
  kh: ["\u{1340D}", "sieve", "筛子", "غربال"],
  ch: ["\u{1337F}", "tethering rope", "系绳", "حبل"],
  ayn: ["\u{1309D}", "arm", "手臂", "ذراع"]
};
const DET = { man: "\u{13000}", woman: "\u{13050}" };
const LAT_SIGN = { a: "a", b: "b", c: "k", d: "d", e: "i", f: "f", g: "g", h: "h", i: "i", j: "j", k: "k", l: "l", m: "m", n: "n",
  o: "w", p: "p", q: "q", r: "r", s: "s", t: "t", u: "w", v: "f", w: "w", x: "k s", y: "y", z: "z" };
const AR_SIGN = { "ا": "a", "أ": "a", "آ": "a", "إ": "i", "ء": "a", "ئ": "i", "ؤ": "w", "ب": "b", "ت": "t", "ث": "s", "ج": "g",
  "ح": "hh", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z",
  "ع": "ayn", "غ": "g", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a", "و": "w", "ي": "i", "ى": "a", "پ": "p", "چ": "ch", "ڤ": "f", "گ": "g" };

const isArabic = s => /[\u0600-\u06ff]/.test(s);
const arClean = s => s.replace(/[\u064b-\u065f\u0670\u0640]/g, "");

/* Sign keys for one word. */
function wordSigns(word) {
  const out = [];
  if (isArabic(word)) {
    const w = arClean(word);
    [...w].forEach((ch, i) => {
      let k = AR_SIGN[ch];
      if (!k) return;
      if (ch === "ي" && i === 0) k = "y";
      if (k === out[out.length - 1] && k !== "a") return;
      out.push(k);
    });
  } else {
    const w = word.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
    for (let i = 0; i < w.length; i++) {
      const two = w.slice(i, i + 2);
      if (two === "sh" || two === "ch" || two === "kh") { out.push(two); i++; continue; }
      if (two === "ph") { out.push("f"); i++; continue; }
      if (two === "th") { out.push("t"); i++; continue; }
      if (two === "gh") { out.push("g"); i++; continue; }
      if (two === "ck") { out.push("k"); i++; continue; }
      if (two === "ee") { out.push("i"); i++; continue; }
      if (two === "oo" || two === "ou") { out.push("w"); i++; continue; }
      const k = LAT_SIGN[w[i]];
      if (!k) continue;
      k.split(" ").forEach(x => out.push(x));
      /* Doubled letters (mm, ss) are written once, as the scribes did. */
      if (out.length > 1 && out[out.length - 1] === out[out.length - 2] && !"aiw".includes(out[out.length - 1])) out.pop();
    }
  }
  return out;
}

/* ---------- Chinese ---------- */
const CN_NAMES = [
  ["穆罕默德", "mohamed mohammed muhammad mohammad mohamad muhamed mohamd", "محمد"],
  ["艾哈迈德", "ahmed ahmad", "احمد"], ["阿里", "ali aly", "علي"], ["奥马尔", "omar umar", "عمر"],
  ["马哈茂德", "mahmoud mahmud", "محمود"], ["穆斯塔法", "mostafa mustafa moustafa", "مصطفي"],
  ["优素福", "youssef yousef yusuf yousif", "يوسف"], ["哈桑", "hassan hasan", "حسن"], ["侯赛因", "hussein husein hossein", "حسين"],
  ["侯萨姆", "hossam hosam husam", "حسام"], ["哈立德", "khaled khalid", "خالد"], ["卡里姆", "karim kareem", "كريم"],
  ["易卜拉欣", "ibrahim", "ابراهيم"], ["阿卜杜拉", "abdullah abdallah", "عبدالله"], ["塔里克", "tarek tariq tarik", "طارق"],
  ["阿姆鲁", "amr amro", "عمرو"], ["齐亚德", "ziad ziyad", "زياد"], ["亚当", "adam", "ادم"], ["叶海亚", "yahia yahya", "يحيي"],
  ["哈姆扎", "hamza hamzah", "حمزه"], ["赛义德", "said saeed sayed", "سعيد"], ["萨米尔", "samir sameer", "سمير"],
  ["阿德尔", "adel adil", "عادل"], ["谢里夫", "sherif sharif", "شريف"], ["瓦利德", "walid waleed", "وليد"],
  ["穆尼尔", "mounir munir", "منير"], ["阿什拉夫", "ashraf", "اشرف"], ["哈尼", "hany hani", "هاني"], ["拉米", "ramy rami", "رامي"],
  ["萨拉", "sara sarah", "ساره"], ["玛丽亚姆", "mariam maryam mariem", "مريم"], ["法蒂玛", "fatma fatima", "فاطمه"],
  ["努尔", "nour nur noor", "نور"], ["阿雅", "aya", "ايه"], ["萨尔玛", "salma", "سلمي"], ["哈娜", "hana", "هنا"],
  ["莱拉", "laila layla leila", "ليلي"], ["亚斯明", "yasmin yasmine jasmine", "ياسمين"], ["阿米拉", "amira", "اميره"],
  ["莫娜", "mona", "مني"], ["拉娜", "rana", "رنا"], ["迪娜", "dina", "دينا"], ["希巴", "heba hiba", "هبه"], ["纳达", "nada", "ندي"],
  ["哈比芭", "habiba", "حبيبه"], ["马拉克", "malak", "ملك"], ["贾娜", "jana", "جنا"], ["宰娜卜", "zeinab zainab", "زينب"],
  ["阿伊莎", "aisha aesha", "عائشه"], ["赫蒂彻", "khadija khadiga", "خديجه"], ["伊曼", "eman iman", "ايمان"], ["丽姆", "reem rim", "ريم"],
  ["约翰", "john", "جون"], ["迈克尔", "michael", "مايكل"], ["大卫", "david", "ديفيد"], ["詹姆斯", "james", ""], ["丹尼尔", "daniel", "دانيال"],
  ["汤姆", "tom", ""], ["马克", "mark", "مارك"], ["彼得", "peter", "بيتر"], ["保罗", "paul", "بولس"], ["乔治", "george", "جورج"],
  ["亚历克斯", "alex", ""], ["米娜", "mina", "مينا"], ["艾玛", "emma", ""], ["安娜", "anna", ""], ["玛丽亚", "maria", "ماريا"],
  ["莉莉", "lily", ""], ["露西", "lucy", ""], ["克里斯", "chris", ""], ["山姆", "sam", ""], ["凯特", "kate", ""], ["艾米丽", "emily", ""],
  ["奥利维亚", "olivia", ""], ["索菲亚", "sophia sofia", "صوفيا"], ["诺亚", "noah", ""], ["卢卡斯", "lucas", ""], ["威廉", "william", ""],
  ["亨利", "henry", ""], ["杰克", "jack", ""], ["瑞安", "ryan", ""], ["凯文", "kevin", ""], ["安德鲁", "andrew", ""], ["约瑟夫", "joseph", ""]
];
const arKey = s => arClean(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, "");
const CN_INDEX = new Map();
for (const [zh, lat, ar] of CN_NAMES) {
  lat.split(" ").filter(Boolean).forEach(k => CN_INDEX.set(k, zh));
  ar.split(" ").filter(Boolean).forEach(k => CN_INDEX.set(arKey(k), zh));
}

const SYL = {
  "": "阿埃伊奥乌", b: "巴贝比博布", p: "帕佩皮波普", d: "达德迪多杜", t: "塔特蒂托图", g: "加格吉戈古", k: "卡克基科库",
  f: "法费菲福富", v: "瓦维维沃武", s: "萨塞西索苏", z: "扎泽齐佐祖", sh: "沙谢希肖舒", ch: "查切奇乔丘", j: "贾杰吉乔朱",
  h: "哈赫希霍胡", kh: "哈赫希霍胡", m: "马梅米莫穆", n: "纳内尼诺努", l: "拉莱利洛卢", r: "拉雷里罗鲁", w: "瓦韦维沃伍", y: "亚耶伊约尤"
};
const NAS = {
  a: { "": "安", b: "班", p: "潘", d: "丹", t: "坦", g: "甘", k: "坎", f: "凡", v: "万", s: "桑", z: "赞", sh: "尚", ch: "钱", j: "詹", h: "汉", kh: "汉", m: "曼", n: "南", l: "兰", r: "兰", w: "万", y: "扬" },
  e: { "": "恩", b: "本", p: "彭", d: "登", t: "滕", g: "根", k: "肯", f: "芬", v: "文", s: "森", z: "曾", sh: "申", ch: "琴", j: "真", h: "亨", kh: "亨", m: "门", n: "嫩", l: "伦", r: "伦", w: "文", y: "延" },
  i: { "": "因", b: "宾", p: "平", d: "丁", t: "廷", g: "金", k: "金", f: "芬", v: "文", s: "辛", z: "津", sh: "欣", ch: "钦", j: "金", h: "欣", kh: "欣", m: "明", n: "宁", l: "林", r: "林", w: "温", y: "因" },
  o: { "": "翁", b: "邦", p: "蓬", d: "东", t: "通", g: "贡", k: "孔", f: "丰", v: "冯", s: "松", z: "宗", sh: "雄", ch: "琼", j: "琼", h: "洪", kh: "洪", m: "蒙", n: "农", l: "隆", r: "龙", w: "翁", y: "永" },
  u: { "": "温", b: "本", p: "彭", d: "敦", t: "屯", g: "贡", k: "昆", f: "丰", v: "文", s: "孙", z: "尊", sh: "顺", ch: "春", j: "君", h: "洪", kh: "洪", m: "蒙", n: "农", l: "伦", r: "伦", w: "温", y: "云" }
};
const CODA = { b: "布", p: "普", d: "德", t: "特", g: "格", k: "克", f: "夫", v: "夫", s: "斯", z: "兹", sh: "什", ch: "奇", j: "吉", h: "赫", kh: "赫", m: "姆", n: "恩", l: "尔", r: "尔", w: "", y: "伊" };
const VOW = "aeiou";
const CONS_RE = /^(sh|ch|kh|[bcdfghjklmnpqrstvwxyz])/;

/* Latin letters to a simple sound string: consonants and the five vowels. */
function latSound(w) {
  return w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "")
    .replace(/ph/g, "f").replace(/th/g, "t").replace(/gh/g, "g").replace(/ck/g, "k").replace(/q/g, "k").replace(/x/g, "ks")
    .replace(/c(?=[eiy])/g, "s").replace(/c(?!h)/g, "k")
    .replace(/ee|ie/g, "i").replace(/oo|ou/g, "u").replace(/a[iy]|e[iy]/g, "e").replace(/aa/g, "a")
    .replace(/([bdfgklmnprstvz])\1/g, "$1")
    .replace(/([^aeiou])y$/, "$1i").replace(/([^aeiou])y([^aeiou])/g, "$1i$2");
}

/* Arabic letters to the same kind of sound string, adding short vowels where Arabic leaves them out. */
const AR_LAT = { "ب": "b", "ت": "t", "ث": "s", "ج": "g", "ح": "h", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "س": "s", "ش": "sh",
  "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "غ": "g", "ف": "f", "ق": "k", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "پ": "p", "چ": "ch", "ڤ": "v", "گ": "g" };
function arSound(word) {
  const w = arClean(word);
  const tok = [];
  [...w].forEach((ch, i) => {
    const prev = tok[tok.length - 1];
    if ("اأآى".includes(ch)) tok.push({ v: "a" });
    else if (ch === "إ") tok.push({ v: "i" });
    else if (ch === "ة") tok.push({ v: "a" });
    else if ("عءئؤ".includes(ch)) { if (!prev) tok.push({ v: "" }); }
    else if (ch === "و") tok.push(!prev || prev.v !== undefined ? { c: "w" } : { v: "u" });
    else if (ch === "ي") tok.push(!prev || prev.v !== undefined ? { c: "y" } : { v: "i" });
    else if (AR_LAT[ch]) {
      if (prev && prev.c === AR_LAT[ch]) return;
      tok.push({ c: AR_LAT[ch] });
    }
  });
  let s = "";
  /* A vowel goes between two consonants unless the first one closes a syllable, and always in a final pair. */
  tok.forEach((x, i) => {
    if (x.c) {
      const closes = /[aeiou]$/.test(s);
      s += x.c;
      const nx = tok[i + 1];
      if (nx && nx.c && (!closes || i === tok.length - 2)) s += "a";
    } else s += x.v;
  });
  return s;
}

/* Sound string to Chinese characters. */
function soundToHan(s) {
  let out = "", i = 0;
  while (i < s.length) {
    const m = s.slice(i).match(CONS_RE);
    let c = m ? m[1] : "";
    if (c === "c") c = "k";
    i += c.length;
    const v = s[i];
    if (v && VOW.includes(v)) {
      i++;
      const after = s.slice(i).match(CONS_RE);
      const nextIsVowel = s[i + 1] && VOW.includes(s[i + 1]);
      if (after && after[1] === "n" && !nextIsVowel) { out += NAS[v][c] ?? NAS[v][""]; i++; continue; }
      out += (SYL[c] || SYL[""])[VOW.indexOf(v)];
    } else if (c) {
      out += CODA[c] ?? "";
    }
  }
  return out;
}

function chineseName(raw) {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  let known = true;
  const parts = words.map(w => {
    const key = isArabic(w) ? arKey(w) : w.toLowerCase().replace(/[^a-z]/g, "");
    if (CN_INDEX.has(key)) return CN_INDEX.get(key);
    known = false;
    return soundToHan(isArabic(w) ? arSound(w) : latSound(w));
  }).filter(Boolean);
  return { zh: parts.join("·"), known };
}

/* ---------- the page ---------- */
const NM = { name: "", det: "none", layout: "v" };

function nameSigns(raw) {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  return words.map(wordSigns);
}

function cartoucheHTML(groups, cls = "") {
  const glyphs = groups.map(g => g.map(k => `<span class="hg" title="${esc(SIGNS[k][state.lang === "zh" ? 2 : state.lang === "ar" ? 3 : 1])}">${SIGNS[k][0]}</span>`).join("")).join(`<i class="hg-gap"></i>`);
  const det = NM.det !== "none" ? `<span class="hg det">${DET[NM.det]}</span>` : "";
  return `<div class="cartouche ${NM.layout === "h" ? "h" : "v"} ${cls}" lang="egy"><div class="c-inner">${glyphs}${det}</div></div>`;
}

function sealHTML(zh) {
  const chars = [...zh.replace(/·/g, "")];
  return `<div class="nm-seal${chars.length > 4 ? " long" : ""}" style="--rows:${Math.ceil(chars.length / 2)}" lang="zh-CN">${chars.map(c => `<span>${c}</span>`).join("")}</div>`;
}

function nameResult() {
  const raw = NM.name.trim();
  if (!raw) return `<p class="empty nm-empty">${t("nm_empty")}</p>`;
  const groups = nameSigns(raw).filter(g => g.length);
  const { zh, known } = chineseName(raw);
  const used = [...new Set(groups.flat())];
  return `<div class="nm-out">
    <section class="nm-card hiero" aria-label="${t("nm_hiero")}">
      <h2>${t("nm_hiero")}</h2>
      ${cartoucheHTML(groups)}
      <button type="button" class="ghost-btn" data-nm-copy>${t("nm_copy")}</button>
    </section>
    <section class="nm-card chinese" aria-label="${t("nm_chinese")}">
      <h2>${t("nm_chinese")}</h2>
      ${sealHTML(zh)}
      <p class="nm-zh" lang="zh-CN">${esc(zh)}</p>
      <p class="nm-kind">${known ? t("nm_known") : t("nm_sound")}</p>
      <button type="button" class="speak sm" data-say="${esc(zh.replace(/·/g, ""))}" aria-label="${t("nm_listen")}">${speakIcon}</button>
    </section>
    <section class="nm-card legend" aria-label="${t("nm_spell")}">
      <h2>${t("nm_spell")}</h2>
      <ul class="nm-legend">${used.map(k => `<li><span class="hg" lang="egy">${SIGNS[k][0]}</span><b>${k === "ayn" ? "ʿ" : k === "hh" ? "ḥ" : k === "kh" ? "kh" : k}</b><small>${SIGNS[k][state.lang === "zh" ? 2 : state.lang === "ar" ? 3 : 1]}</small></li>`).join("")}
      ${NM.det !== "none" ? `<li><span class="hg" lang="egy">${DET[NM.det]}</span><b>·</b><small>${t("nm_det_" + NM.det)}</small></li>` : ""}</ul>
    </section>
  </div>
  <div class="nm-actions">
    <button type="button" class="btn red" data-nm-download>${t("nm_download")} ${arrow}</button>
    ${navigator.share ? `<button type="button" class="ghost-btn strong" data-nm-share>${t("nm_share")}</button>` : ""}
  </div>`;
}

function segBtns(key, opts) {
  return `<div class="seg" role="radiogroup">${opts.map(([v, label]) =>
    `<button type="button" role="radio" aria-checked="${NM[key] === v}" class="${NM[key] === v ? "on" : ""}" data-nm-${key}="${v}">${label}</button>`).join("")}</div>`;
}

function viewName() {
  const samples = state.lang === "ar" ? ["محمد", "سارة", "يوسف", "نور"] : ["Mohamed", "Sara", "Youssef", "Emma"];
  return `${subHead(t("nm_title"), t("nm_lead"))}
  <section class="wrap page studio-name">
    <form class="search big nm-form" id="nmForm" autocomplete="off">
      <span class="nm-ic" aria-hidden="true">${SIGNS.r[0]}</span>
      <input type="text" id="nmInput" maxlength="40" value="${esc(NM.name)}" placeholder="${t("nm_placeholder")}" aria-label="${t("nm_placeholder")}" spellcheck="false">
      <button type="submit" aria-label="${t("nm_write")}">${arrow}</button>
    </form>
    <div class="nm-try">${t("nm_try")} ${samples.map(s => `<button type="button" class="chip" data-nm-sample="${esc(s)}">${s}</button>`).join("")}</div>
    <div class="nm-opts">
      <label>${t("nm_det")}</label>${segBtns("det", [["none", t("nm_det_none")], ["man", t("nm_det_man")], ["woman", t("nm_det_woman")]])}
      <label>${t("nm_layout")}</label>${segBtns("layout", [["v", t("nm_vertical")], ["h", t("nm_horizontal")]])}
    </div>
    <div id="nmOut">${nameResult()}</div>
    <p class="note">${t("nm_note")}</p>
  </section>`;
}

function refreshName() {
  const out = document.getElementById("nmOut");
  if (out) out.innerHTML = nameResult();
}

function rewardName() {
  const key = NM.name.trim().toLowerCase();
  if (key && Progress.addTo("names", key)) { Progress.addPoints(3); Progress.bump("namesMade"); }
}

/* ---------- the shareable card, drawn on a canvas ---------- */
async function nameCard() {
  const raw = NM.name.trim();
  const groups = nameSigns(raw).filter(g => g.length);
  const glyphs = groups.map(g => g.map(k => SIGNS[k][0]));
  if (NM.det !== "none") glyphs.push([DET[NM.det]]);
  const flat = glyphs.flat();
  const { zh } = chineseName(raw);
  const chars = [...zh.replace(/·/g, "")];
  const HF = '"Noto Sans Egyptian Hieroglyphs"', CF = '"Noto Serif SC"';
  try {
    await Promise.all([document.fonts.load(`80px ${HF}`, flat.join("")), document.fonts.load(`700 80px ${CF}`, chars.join("") + "中埃文化之桥"),
      document.fonts.load(`600 60px "Cormorant Garamond"`, raw), document.fonts.load(`700 60px Amiri`, raw)]);
  } catch (e) {}

  const W = 1080, H = 1350, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  const dark = document.documentElement.dataset.theme === "dark";
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, dark ? "#2a1d18" : "#f8ecdf"); bg.addColorStop(1, dark ? "#1b1412" : "#efd9c4");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  /* sun */
  const sun = x.createRadialGradient(W * .5, 330, 10, W * .5, 330, 260);
  sun.addColorStop(0, "rgba(200,60,50,.22)"); sun.addColorStop(1, "rgba(200,60,50,0)");
  x.fillStyle = sun; x.fillRect(0, 0, W, 700);
  /* frame */
  const red = dark ? "#d9524a" : "#8e1d20", gold = dark ? "#d6a868" : "#b8874b", ink = dark ? "#f3e5d6" : "#2b1d17";
  x.strokeStyle = red; x.lineWidth = 6; x.strokeRect(36, 36, W - 72, H - 72);
  x.strokeStyle = gold; x.lineWidth = 2; x.strokeRect(54, 54, W - 108, H - 108);
  [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]].forEach(([cx, cy]) => {
    x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillStyle = red; x.fillRect(-11, -11, 22, 22); x.restore();
  });
  /* name */
  x.textAlign = "center"; x.fillStyle = ink;
  x.font = isArabic(raw) ? `700 76px Amiri, serif` : `600 80px "Cormorant Garamond", serif`;
  x.direction = isArabic(raw) ? "rtl" : "ltr";
  x.fillText(raw, W / 2, 170, W - 200);
  x.direction = "ltr";

  /* cartouche (left) */
  const n = flat.length + Math.max(0, glyphs.length - 1) * .35;
  const gs = Math.min(110, 760 / Math.max(n, 1));
  const ch = Math.max(gs * n + 90, 380), cw = gs + 90, cx = 330, cy = 250;
  x.lineWidth = 7; x.strokeStyle = gold;
  roundRect(x, cx - cw / 2, cy, cw, ch, cw / 2); x.stroke();
  x.lineWidth = 2.5; roundRect(x, cx - cw / 2 + 12, cy + 12, cw - 24, ch - 24, (cw - 24) / 2); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(cx - cw / 2 - 14, cy + ch + 16); x.lineTo(cx + cw / 2 + 14, cy + ch + 16); x.stroke();
  x.fillStyle = ink; x.font = `${gs * .86}px ${HF}`; x.textBaseline = "middle";
  let y = cy + 45 + gs / 2;
  glyphs.forEach((g, gi) => {
    g.forEach(c => { x.fillText(c, cx, y); y += gs; });
    if (gi < glyphs.length - 1) y += gs * .35;
  });

  /* seal (right) */
  const sz = Math.min(150, 760 / Math.max(chars.length, 1));
  const sx = 750, sw = sz + 60, sh = sz * chars.length + 60, sy = 250 + Math.max(0, (ch - sh) / 2);
  x.fillStyle = red; roundRect(x, sx - sw / 2, sy, sw, sh, 18); x.fill();
  x.strokeStyle = dark ? "#2a1d18" : "#f8ecdf"; x.lineWidth = 4; roundRect(x, sx - sw / 2 + 12, sy + 12, sw - 24, sh - 24, 10); x.stroke();
  x.fillStyle = dark ? "#2a1d18" : "#fbf3ea"; x.font = `700 ${sz * .82}px ${CF}`;
  chars.forEach((c, i) => x.fillText(c, sx, sy + 30 + sz * i + sz / 2));

  /* footer */
  x.textBaseline = "alphabetic"; x.fillStyle = red; x.font = `700 40px ${CF}`;
  x.fillText(zh, W / 2, H - 200, W - 200);
  x.fillStyle = ink; x.globalAlpha = .75; x.font = `500 34px "Cormorant Garamond", serif`;
  x.fillText("Sino-Egyptian Cultural Atlas · 中埃文化之桥", W / 2, H - 110);
  x.globalAlpha = 1;
  return new Promise(res => cv.toBlob(res, "image/png"));
}

function roundRect(x, l, t2, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  x.beginPath(); x.moveTo(l + r, t2); x.arcTo(l + w, t2, l + w, t2 + h, r); x.arcTo(l + w, t2 + h, l, t2 + h, r);
  x.arcTo(l, t2 + h, l, t2, r); x.arcTo(l, t2, l + w, t2, r); x.closePath();
}

const cardFile = () => `atlas-name-${(NM.name.trim().replace(/[^\p{L}\p{N}]+/gu, "-") || "card").slice(0, 30)}.png`;

app.addEventListener("click", async e => {
  const b = e.target.closest("[data-nm-sample],[data-nm-det],[data-nm-layout],[data-nm-copy],[data-nm-download],[data-nm-share]");
  if (!b) return;
  if (b.dataset.nmSample) { NM.name = b.dataset.nmSample; document.getElementById("nmInput").value = NM.name; SFX.tap(); refreshName(); rewardName(); return; }
  if (b.dataset.nmDet || b.dataset.nmLayout) {
    if (b.dataset.nmDet) NM.det = b.dataset.nmDet; else NM.layout = b.dataset.nmLayout;
    b.parentNode.querySelectorAll("button").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    SFX.tap(); refreshName(); return;
  }
  if (b.dataset.nmCopy !== undefined) {
    const text = nameSigns(NM.name).map(g => g.map(k => SIGNS[k][0]).join("")).join(" ") + (NM.det !== "none" ? DET[NM.det] : "");
    try { await navigator.clipboard.writeText(text); toast(t("nm_copied")); } catch (err) { toast(text); }
    rewardName(); return;
  }
  if (b.dataset.nmDownload !== undefined) {
    const blob = await nameCard();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = cardFile(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    SFX.stamp(); toast(t("nm_saved")); rewardName(); return;
  }
  if (b.dataset.nmShare !== undefined) {
    const blob = await nameCard();
    const file = new File([blob], cardFile(), { type: "image/png" });
    const data = navigator.canShare && navigator.canShare({ files: [file] }) ? { files: [file], title: t("nm_title") } : { title: t("nm_title"), url: location.href };
    try { await navigator.share(data); rewardName(); } catch (err) {}
  }
});

app.addEventListener("input", e => {
  if (e.target.id !== "nmInput") return;
  NM.name = e.target.value;
  refreshName();
});
app.addEventListener("submit", e => {
  if (e.target.id !== "nmForm") return;
  e.preventDefault(); e.stopPropagation();
  NM.name = document.getElementById("nmInput").value;
  refreshName();
  if (NM.name.trim()) { SFX.good(); rewardName(); document.getElementById("nmOut").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
}, true);
