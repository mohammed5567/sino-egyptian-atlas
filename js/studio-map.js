/* The Silk Road: an interactive map of the land and sea routes between China and Egypt.
   Coastlines, rivers and borders come from Natural Earth (js/silkmap-data.js, loaded on first visit). */

const CITIES = [
  { id: "beijing", lon: 116.4, lat: 39.9, c: "cn", img: "images/beijing.jpg", zh: "北京", py: "Běijīng", en: "Beijing", ar: "بكين", terms: ["beijing", "changcheng"],
    txt: { en: "The later capital of the empire. Caravans from the west ended here under the Yuan and Ming, and the Great Wall guarded its north.",
           zh: "帝国后来的都城。元明时期，西来的驼队在这里落脚，长城守护着它的北方。",
           ar: "العاصمة اللاحقة للإمبراطورية. انتهت هنا قوافل الغرب في عهد أسرتي يوان ومينغ، وحمى سور الصين شمالها." } },
  { id: "hangzhou", lon: 120.15, lat: 30.27, c: "cn", img: "images/westlake.jpg", zh: "杭州", py: "Hángzhōu", en: "Hangzhou", ar: "هانغتشو", terms: ["chawenhua"],
    txt: { en: "City of silk and tea by the West Lake. Much of the silk that crossed the world was woven in this region.",
           zh: "西湖边的丝绸与茶之城。走向世界的丝绸，很多出自这一带的织机。",
           ar: "مدينة الحرير والشاي على البحيرة الغربية. نُسج في هذه المنطقة كثير من الحرير الذي عبر العالم." } },
  { id: "xian", lon: 108.94, lat: 34.34, c: "cn", img: "images/sichouzhilu.jpg", zh: "西安", py: "Xī'ān", en: "Xi'an (Chang'an)", ar: "شيآن (تشانغآن)", route: "land", terms: ["sichouzhilu", "kongzi"],
    txt: { en: "Once called Chang'an, capital of the Han and Tang. The land route began at its west gate, where camels were loaded with silk.",
           zh: "古称长安，汉唐的都城。陆上丝绸之路从它的西门出发，骆驼在这里驮上丝绸。",
           ar: "كانت تُسمى تشانغآن، عاصمة أسرتي هان وتانغ. بدأ الطريق البري من بوابتها الغربية، حيث كانت الجمال تُحمَّل بالحرير." } },
  { id: "dunhuang", lon: 94.66, lat: 40.14, c: "cn", zh: "敦煌", py: "Dūnhuáng", en: "Dunhuang", ar: "دونهوانغ", route: "land", glyph: "窟", terms: ["shufa"],
    txt: { en: "Oasis at the edge of the desert, famous for the Mogao caves: hundreds of painted grottoes made by travellers and monks.",
           zh: "沙漠边缘的绿洲，以莫高窟闻名：几百个由旅人和僧人开凿彩绘的石窟。",
           ar: "واحة على حافة الصحراء، تشتهر بكهوف موقاو: مئات الكهوف الملونة التي صنعها المسافرون والرهبان." } },
  { id: "kashgar", lon: 75.99, lat: 39.47, c: "other", zh: "喀什", py: "Kāshí", en: "Kashgar", ar: "كاشغر", route: "land", glyph: "市",
    txt: { en: "The great market at the foot of the Pamir mountains, where the northern and southern desert roads met before climbing west.",
           zh: "帕米尔高原脚下的大集市，沙漠南北两路在这里会合，再向西翻山。",
           ar: "السوق الكبير عند سفح جبال بامير، حيث يلتقي طريقا الصحراء الشمالي والجنوبي قبل الصعود غربًا." } },
  { id: "samarkand", lon: 66.97, lat: 39.65, c: "other", zh: "撒马尔罕", py: "Sāmǎ'ěrhǎn", en: "Samarkand", ar: "سمرقند", route: "land", glyph: "纸",
    txt: { en: "Blue-domed trading city of Central Asia. Paper making reached the Islamic world here in the 8th century, then travelled on to Baghdad and Cairo.",
           zh: "中亚的蓝顶商城。八世纪，造纸术从这里传入伊斯兰世界，再传到巴格达和开罗。",
           ar: "مدينة التجارة ذات القباب الزرقاء في آسيا الوسطى. وصلت صناعة الورق إلى العالم الإسلامي من هنا في القرن الثامن، ثم إلى بغداد والقاهرة." } },
  { id: "merv", lon: 62.19, lat: 37.66, c: "other", zh: "木鹿", py: "Mùlù", en: "Merv", ar: "مرو", route: "land", glyph: "驿",
    txt: { en: "One of the largest cities on Earth in the 12th century, a resting stop where caravans changed animals and goods.",
           zh: "十二世纪世界上最大的城市之一，驼队在这里休整、换牲口、换货物。",
           ar: "من أكبر مدن العالم في القرن الثاني عشر، محطة استراحة تبدّل فيها القوافل الدواب والبضائع." } },
  { id: "baghdad", lon: 44.36, lat: 33.31, c: "other", zh: "巴格达", py: "Bāgédá", en: "Baghdad", ar: "بغداد", route: "land", glyph: "书",
    txt: { en: "Capital of the Abbasids and home of the House of Wisdom, where Chinese paper helped spread books across the Arab world.",
           zh: "阿拔斯王朝的都城，智慧宫所在地。中国的纸让书籍在阿拉伯世界传播开来。",
           ar: "عاصمة العباسيين وموطن بيت الحكمة، حيث ساعد الورق الصيني على انتشار الكتب في العالم العربي." } },
  { id: "damascus", lon: 36.29, lat: 33.51, c: "other", zh: "大马士革", py: "Dàmǎshìgé", en: "Damascus", ar: "دمشق", route: "land", glyph: "锦",
    txt: { en: "One of the oldest cities still lived in. Its weavers learned from Chinese silk and made their own famous damask.",
           zh: "世界上最古老的有人居住的城市之一。这里的织工向中国丝绸学习，织出了有名的大马士革锦缎。",
           ar: "من أقدم المدن المأهولة في العالم. تعلّم نسّاجوها من الحرير الصيني وصنعوا قماش الدمسق الشهير." } },
  { id: "guangzhou", lon: 113.26, lat: 23.13, c: "cn", zh: "广州", py: "Guǎngzhōu", en: "Guangzhou", ar: "قوانغتشو", route: "sea", glyph: "港", terms: ["hezuo"],
    txt: { en: "The great port of the south. Arab and Persian merchants lived here, and ships left loaded with porcelain, silk and tea.",
           zh: "南方的大港口。阿拉伯和波斯商人在这里居住，商船满载瓷器、丝绸和茶叶出海。",
           ar: "ميناء الجنوب الكبير. عاش فيه تجار عرب وفرس، وأبحرت منه السفن محمّلة بالخزف والحرير والشاي." } },
  { id: "malacca", lon: 102.25, lat: 2.19, c: "other", zh: "马六甲", py: "Mǎliùjiǎ", en: "Malacca", ar: "ملقا", route: "sea", glyph: "峡",
    txt: { en: "The narrow strait every ship had to pass. Admiral Zheng He's fleets stopped here on their way to Arabia and Africa.",
           zh: "每艘船都必须经过的狭窄海峡。郑和的船队前往阿拉伯和非洲时在这里停靠。",
           ar: "المضيق الضيق الذي كان على كل سفينة عبوره. توقفت هنا أساطيل الأدميرال تشنغ خه في طريقها إلى بلاد العرب وأفريقيا." } },
  { id: "colombo", lon: 79.86, lat: 6.93, c: "other", zh: "锡兰", py: "Xīlán", en: "Sri Lanka", ar: "سريلانكا", route: "sea", glyph: "宝",
    txt: { en: "The island of gems and cinnamon in the middle of the ocean, where the monsoon winds decided when ships could sail on.",
           zh: "大洋中间的宝石和肉桂之岛，季风决定了船什么时候能继续航行。",
           ar: "جزيرة الأحجار الكريمة والقرفة في وسط المحيط، حيث كانت الرياح الموسمية تحدد متى تبحر السفن." } },
  { id: "calicut", lon: 75.78, lat: 11.25, c: "other", zh: "古里", py: "Gǔlǐ", en: "Calicut", ar: "كاليكوت", route: "sea", glyph: "椒",
    txt: { en: "Pepper port of India's west coast. Chinese, Arab and Egyptian traders all met in its markets.",
           zh: "印度西海岸的胡椒港。中国、阿拉伯和埃及的商人都在这里的市场相遇。",
           ar: "ميناء الفلفل على ساحل الهند الغربي. التقى في أسواقه التجار الصينيون والعرب والمصريون." } },
  { id: "aden", lon: 45.03, lat: 12.79, c: "other", zh: "亚丁", py: "Yàdīng", en: "Aden", ar: "عدن", route: "sea", glyph: "香",
    txt: { en: "Gateway to the Red Sea and land of frankincense. Goods for Egypt were loaded onto smaller ships here.",
           zh: "红海的门户，乳香之乡。运往埃及的货物在这里换上小船。",
           ar: "بوابة البحر الأحمر وأرض اللبان. كانت البضائع المتجهة إلى مصر تُنقل هنا إلى سفن أصغر." } },
  { id: "berenice", lon: 35.47, lat: 23.91, c: "eg", zh: "贝勒尼基", py: "Bèilèníjī", en: "Berenice", ar: "برنيس", route: "sea", glyph: "\u{1329D}", eg: true,
    txt: { en: "Egypt's ancient Red Sea port. Silk and spices were unloaded here and carried by camel across the desert to the Nile.",
           zh: "埃及古代的红海港口。丝绸和香料在这里卸下，用骆驼穿过沙漠运到尼罗河。",
           ar: "ميناء مصر القديم على البحر الأحمر. كان الحرير والتوابل يُفرَّغان هنا ويُحملان على الجمال عبر الصحراء إلى النيل." } },
  { id: "luxor", lon: 32.64, lat: 25.69, c: "eg", img: "images/tut.jpg", zh: "卢克索", py: "Lúkèsuǒ", en: "Luxor", ar: "الأقصر", route: "sea", terms: ["falao", "xiangxing"],
    txt: { en: "Ancient Thebes, city of temples and royal tombs. Goods from the Red Sea reached the Nile nearby, then sailed north.",
           zh: "古代的底比斯，神庙和王陵之城。红海来的货物在附近到达尼罗河，再顺流北上。",
           ar: "طيبة القديمة، مدينة المعابد ومقابر الملوك. كانت بضائع البحر الأحمر تصل إلى النيل بالقرب منها ثم تبحر شمالًا." } },
  { id: "aswan", lon: 32.9, lat: 24.09, c: "eg", img: "images/nile.jpg", zh: "阿斯旺", py: "Āsīwàng", en: "Aswan", ar: "أسوان", terms: ["niluohe"],
    txt: { en: "Where white-sailed feluccas glide between granite islands. Its stone built obelisks and temples all along the Nile.",
           zh: "白帆三角船在花岗岩小岛之间穿行。这里的石头建起了尼罗河沿岸的方尖碑和神庙。",
           ar: "حيث تنساب الفلوكات ذات الأشرعة البيضاء بين جزر الجرانيت. بُنيت من حجرها المسلات والمعابد على طول النيل." } },
  { id: "cairo", lon: 31.24, lat: 30.04, c: "eg", img: "images/cairo.jpg", zh: "开罗", py: "Kāiluó", en: "Cairo", ar: "القاهرة", route: "both", terms: ["kailuo", "jinzita", "youyi"],
    txt: { en: "Chinese porcelain filled Cairo's markets in the Middle Ages; pieces are still dug up at Fustat. Today it is a close partner of Beijing.",
           zh: "中世纪时，开罗的市场摆满了中国瓷器，福斯塔特至今还能挖出碎片。今天它是北京的亲密伙伴。",
           ar: "امتلأت أسواق القاهرة بالخزف الصيني في العصور الوسطى، وما زالت قطعه تُكتشف في الفسطاط. واليوم هي شريك قريب لبكين." } },
  { id: "alexandria", lon: 29.92, lat: 31.2, c: "eg", zh: "亚历山大", py: "Yàlìshāndà", en: "Alexandria", ar: "الإسكندرية", route: "both", glyph: "\u{13216}", eg: true, terms: ["shishen"],
    txt: { en: "The Mediterranean end of the road, with its lighthouse and great library. From here silk sailed on to Rome.",
           zh: "丝绸之路在地中海的终点，有灯塔和大图书馆。丝绸从这里继续运往罗马。",
           ar: "نهاية الطريق على البحر المتوسط، بمنارتها ومكتبتها العظيمة. ومن هنا أبحر الحرير إلى روما." } }
];

const ROUTES = {
  land: ["xian", [103.8, 36.06], "dunhuang", [93.5, 42.8], [89.19, 42.95], [82.96, 41.72], "kashgar", [71.5, 39.9], "samarkand", "merv",
    [58.8, 36.2], [51.4, 35.6], [48.5, 34.6], "baghdad", [40.6, 34.5], [38.27, 34.55], "damascus", [34.47, 31.5], [32.6, 30.6], "cairo", "alexandria"],
  sea: ["guangzhou", [112.5, 20.2], [110, 16], [107.6, 10.5], [105.2, 6], [104, 1.8], "malacca", [99, 4.8], [95, 6.4], [88, 5.8], [82.3, 5.6],
    "colombo", [77.3, 7.6], [75.6, 9.6], "calicut", [70, 12.3], [60, 13.4], [51, 12.3], "aden", [43.4, 12.7], [41.2, 15.6], [38.6, 19.6], [36.6, 22.4],
    "berenice", [34, 25.2], "luxor", [32.35, 26.3], [31.2, 27.2], [30.8, 28.5], [31.15, 29.3], "cairo", "alexandria"],
  feed: ["beijing", [114, 36.5], "xian"],
  feed2: ["hangzhou", [116.5, 26], "guangzhou"]
};

const SR = { route: "both", sel: null, vb: null, playing: false, raf: 0, stopAt: 0, tourIdx: 0, tourList: [], drag: null };
const cityById = id => CITIES.find(c => c.id === id);
const proj = (lon, lat) => [(lon - SILKMAP.lon0) * SILKMAP.kx, (SILKMAP.lat1 - lat) * SILKMAP.ky];
const cName = c => state.lang === "zh" ? c.zh : state.lang === "ar" ? c.ar : c.en;

/* Smooth line through the points (Catmull-Rom as cubic Béziers). */
function smoothPath(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(v => v.toFixed(1)).join(" ")} ${c2.map(v => v.toFixed(1)).join(" ")} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
const routePts = key => ROUTES[key].map(p => typeof p === "string" ? proj(cityById(p).lon, cityById(p).lat) : proj(p[0], p[1]));

const camelSVG = `<g class="mover-art"><path d="M-14 4 q2-9 7-9 q3 0 4 4 q2-6 6-6 q4 0 5 6 l4-4 q3 0 3 3 l-3 2 -1 8 h-3 v-6 h-10 v6 h-3 v-6 q-6 0-9 2z"/></g>`;
const shipSVG = `<g class="mover-art"><path d="M-13 3 h26 l-5 6 h-16z"/><path d="M-1 3 V-14 L11 1 Z" class="sail"/><path d="M-3 3 V-10 L-11 1 Z" class="sail"/></g>`;

function mapSVG() {
  const M = SILKMAP;
  const grat = [];
  for (let lon = 30; lon <= 120; lon += 10) { const [x] = proj(lon, 0); grat.push(`<path d="M${x.toFixed(1)} 0V${M.h}"/>`); }
  for (let lat = 0; lat <= 50; lat += 10) { const [, y] = proj(0, lat); grat.push(`<path d="M0 ${y.toFixed(1)}H${M.w}"/>`); }
  const routes = ["feed", "feed2", "land", "sea"].map(k => {
    const kind = k.startsWith("feed") ? (k === "feed" ? "land" : "sea") : k;
    return `<path id="sr-${k}" class="sr-route r-${kind}${k.startsWith("feed") ? " feed" : ""}" d="${smoothPath(routePts(k))}"/>`;
  }).join("");
  const cities = CITIES.map(c => {
    const [x, y] = proj(c.lon, c.lat);
    const visited = Progress.set("cities").has(c.id);
    const anchor = ["alexandria", "damascus", "aden", "baghdad"].includes(c.id) ? "end" : "start";
    const dx = anchor === "end" ? -9 : 9, dy = c.id === "aswan" ? 12 : c.id === "luxor" ? -6 : c.id === "cairo" ? 2 : 4;
    return `<g class="sr-city c-${c.c}${visited ? " visited" : ""}${SR.sel === c.id ? " on" : ""}" data-city="${c.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(cName(c))}">
      <circle class="pulse" r="9"/><circle class="dot" r="5"/>
      <text x="${dx}" y="${dy}" text-anchor="${anchor}">${esc(cName(c))}</text>
    </g>`;
  }).join("");
  const rivers = Object.entries(M.rivers).map(([k, d]) => `<path class="sr-river${k === "nile" ? " nile" : ""}" d="${d}"/>`).join("");
  const [ex, ey] = proj(27.4, 23.2), [cx2, cy2] = proj(103, 33);
  return `<svg class="sr-svg" id="srSvg" viewBox="0 0 ${M.w} ${M.h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${t("sr_title")}">
    <defs>
      <radialGradient id="srSea" cx="50%" cy="40%" r="75%"><stop offset="0" class="sea1"/><stop offset="1" class="sea2"/></radialGradient>
      <filter id="srSoft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.2"/></filter>
    </defs>
    <rect class="sr-sea" x="-2000" y="-2000" width="${M.w + 4000}" height="${M.h + 4000}" fill="url(#srSea)"/>
    <g class="sr-grat">${grat.join("")}</g>
    <path class="sr-land-shadow" d="${M.land}" filter="url(#srSoft)"/>
    <path class="sr-land" d="${M.land}"/>
    <path class="sr-cn" d="${M.china}"/><path class="sr-eg" d="${M.egypt}"/>
    <path class="sr-lake" d="${M.lakes}"/>
    ${rivers}
    <text class="sr-country" x="${cx2}" y="${cy2}">${t("sr_china")}</text>
    <text class="sr-country eg" x="${ex}" y="${ey}">${t("sr_egypt")}</text>
    <g class="sr-routes" data-show="${SR.route}">${routes}</g>
    <g class="sr-cities">${cities}</g>
    <g class="sr-mover" id="srMover" style="display:none"></g>
  </svg>
  <svg class="sr-compass-box" viewBox="-40 -48 80 88" aria-hidden="true">${compass(0, 0)}</svg>`;
}

function compass(x, y) {
  return `<g class="sr-compass" transform="translate(${x} ${y})" aria-hidden="true">
    <circle r="30"/><circle r="22" class="in"/>
    <path d="M0 -34 L6 0 L0 34 L-6 0Z" class="n"/><path d="M-34 0 L0 6 L34 0 L0 -6Z"/>
    <text y="-38">N</text>
  </g>`;
}

function cityPanel() {
  const c = cityById(SR.sel);
  const n = Progress.set("cities").size;
  if (!c) return `<div class="sr-hint">
      <p>${t("sr_pick")}</p>
      <div class="sr-prog">${ring(n, CITIES.length, 54)}<span>${tf("sr_visited", { n, m: CITIES.length })}</span></div>
    </div>`;
  const rel = (c.terms || []).map(id => TERMS.find(x => x.id === id)).filter(Boolean);
  const art = c.img ? photo(c.img, "sr-img") : `<div class="sr-img sr-emblem c-${c.c}"><span${c.eg ? ' lang="egy" class="hgl"' : ' lang="zh-CN"'}>${c.glyph || c.zh[0]}</span></div>`;
  return `<article class="sr-card" style="--i:0">
    ${art}
    <div class="sr-body">
      <h2>${esc(cName(c))}</h2>
      <p class="sr-names"><b lang="zh-CN">${c.zh}</b> ${PY.html(c.py)}
        <button type="button" class="speak sm" data-say="${esc(c.zh)}" aria-label="${t("listen")}">${speakIcon}</button>
        ${state.lang !== "ar" ? `<span lang="ar" dir="rtl">${c.ar}</span>` : `<span>${c.en}</span>`}</p>
      <p>${L(c.txt)}</p>
      ${rel.length ? `<h3>${t("sr_related")}</h3><div class="pills">${rel.map(r => `<a href="#term-${r.id}" lang="zh-CN">${r.zh}<small>${tName(r) === r.zh ? r.en : tName(r)}</small></a>`).join("")}</div>` : ""}
      <div class="sr-nav">
        <button type="button" class="ghost-btn" data-sr-step="-1">${state.lang === "ar" ? "→" : "←"} ${t("sr_prev")}</button>
        <span class="sr-count">${tf("sr_visited", { n, m: CITIES.length })}</span>
        <button type="button" class="ghost-btn strong" data-sr-step="1">${t("sr_next")} ${state.lang === "ar" ? "←" : "→"}</button>
      </div>
    </div>
  </article>`;
}

function viewSilk() {
  if (typeof SILKMAP === "undefined") {
    loadScript("js/silkmap-data.js?v=3").then(() => { if (location.hash === "#silkroad") rerender(); });
    return `${subHead(t("sr_title"), t("sr_lead"))}<section class="wrap page"><div class="sr-loading"></div></section>`;
  }
  return `${subHead(t("sr_title"), t("sr_lead"))}
  <section class="wrap page silk">
    <div class="sr-bar">
      <div class="seg" role="radiogroup" aria-label="${t("sr_title")}">${[["both", t("sr_both")], ["land", t("sr_land")], ["sea", t("sr_sea")]].map(([v, l]) =>
        `<button type="button" role="radio" aria-checked="${SR.route === v}" class="${SR.route === v ? "on" : ""}" data-sr-route="${v}"><i class="sw-${v}"></i>${l}</button>`).join("")}</div>
      <button type="button" class="btn red sr-play" data-sr-play>${playIcon}<span>${t("sr_play")}</span></button>
    </div>
    <div class="sr-layout">
      <div class="sr-map" id="srMap">
        ${mapSVG()}
        <div class="sr-zoom">
          <button type="button" data-sr-zoom="1.5" aria-label="${t("sr_zoomIn")}">+</button>
          <button type="button" data-sr-zoom="0.67" aria-label="${t("sr_zoomOut")}">−</button>
          <button type="button" data-sr-zoom="0" aria-label="${t("sr_reset")}">⤢</button>
        </div>
        <span class="sr-drag">${t("sr_drag")}</span>
      </div>
      <aside class="sr-panel" id="srPanel" aria-live="polite">${cityPanel()}</aside>
    </div>
  </section>`;
}

const pauseIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>`;

function loadScript(src) {
  loadScript.p = loadScript.p || {};
  return loadScript.p[src] = loadScript.p[src] || new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}

/* ---------- camera: the SVG viewBox ---------- */
const fullVB = () => [0, 0, SILKMAP.w, SILKMAP.h];
function setVB(vb, animate = true) {
  const svg = document.getElementById("srSvg");
  if (!svg) return;
  const from = SR.vb || fullVB();
  const clampVB = v => {
    const [W, H] = [SILKMAP.w, SILKMAP.h];
    const w = Math.min(W, Math.max(W / 6, v[2])), h = w * H / W;
    return [Math.min(W - w, Math.max(0, v[0])), Math.min(H - h, Math.max(0, v[1])), w, h];
  };
  const to = clampVB(vb);
  cancelAnimationFrame(setVB.raf);
  if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { SR.vb = to; svg.setAttribute("viewBox", to.join(" ")); return scaleLabels(); }
  const t0 = performance.now(), dur = 650;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    SR.vb = from.map((v, i) => v + (to[i] - v) * e);
    svg.setAttribute("viewBox", SR.vb.join(" "));
    scaleLabels();
    if (k < 1) setVB.raf = requestAnimationFrame(step);
  };
  setVB.raf = requestAnimationFrame(step);
}
/* The map is drawn with "slice", so the side that fills the box sets the scale. */
function unitsPerPx() {
  const r = document.getElementById("srSvg")?.getBoundingClientRect(), vb = SR.vb || fullVB();
  return r && r.width ? Math.min(vb[2] / r.width, vb[3] / r.height) : 1;
}
/* Keep dots and labels the same size on screen whatever the zoom. */
function scaleLabels() {
  const map = document.getElementById("srMap");
  /* --z = map units per screen pixel, so a "13px" label is 13 pixels on any screen and at any zoom. */
  const svg = document.getElementById("srSvg");
  if (map && svg && SR.vb) map.style.setProperty("--z", unitsPerPx().toFixed(3));
}
function zoomBy(f, cx, cy) {
  const vb = SR.vb || fullVB();
  if (!f) return setVB(fullVB());
  const w = vb[2] / f, h = vb[3] / f;
  cx = cx ?? vb[0] + vb[2] / 2; cy = cy ?? vb[1] + vb[3] / 2;
  setVB([cx - w / 2, cy - h / 2, w, h]);
}
function focusCity(id, z = 2.4) {
  const c = cityById(id);
  const [x, y] = proj(c.lon, c.lat);
  const w = SILKMAP.w / z, h = SILKMAP.h / z;
  setVB([x - w / 2, y - h / 2, w, h]);
}

/* ---------- choosing a city ---------- */
function selectCity(id, { focus = true } = {}) {
  SR.sel = id;
  document.querySelectorAll(".sr-city").forEach(g => g.classList.toggle("on", g.dataset.city === id));
  if (Progress.addTo("cities", id)) {
    Progress.addPoints(1);
    document.querySelector(`.sr-city[data-city="${id}"]`)?.classList.add("visited");
    toast(t("sr_newCity"));
  }
  const panel = document.getElementById("srPanel");
  if (panel) panel.innerHTML = cityPanel();
  if (focus) focusCity(id);
  SFX.tap();
  if (innerWidth < 900 && !SR.playing) panel?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function tourList() {
  const keys = SR.route === "both" ? ["land", "sea"] : [SR.route];
  const ids = [];
  keys.forEach(k => ROUTES[k].forEach(p => { if (typeof p === "string" && !ids.includes(p)) ids.push(p); }));
  CITIES.forEach(c => { if (!ids.includes(c.id)) ids.push(c.id); });
  return ids;
}

/* ---------- the journey: a caravan (or a ship) walks the route and stops at each city ---------- */
function playJourney() {
  const btn = document.querySelector("[data-sr-play]");
  if (SR.playing) { stopJourney(); return; }
  const keys = SR.route === "both" ? ["land", "sea"] : [SR.route];
  SR.playing = true;
  btn.innerHTML = `${pauseIcon}<span>${t("sr_pause")}</span>`;
  const mover = document.getElementById("srMover");
  let ki = 0;
  const runLeg = () => {
    if (!SR.playing) return;
    if (ki >= keys.length) { stopJourney(); SFX.win(); setVB(fullVB()); return; }
    const key = keys[ki];
    const path = document.getElementById("sr-" + key);
    const len = path.getTotalLength();
    /* Where on the path each city on this route sits. */
    const stops = ROUTES[key].filter(p => typeof p === "string").map(id => {
      const [x, y] = proj(cityById(id).lon, cityById(id).lat);
      let best = 0, bd = Infinity;
      for (let s = 0; s <= len; s += 2) { const p = path.getPointAtLength(s); const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = s; } }
      return { id, at: best };
    });
    mover.innerHTML = key === "sea" ? shipSVG : camelSVG;
    mover.style.display = "";
    mover.dataset.kind = key;
    let si = 0, s = 0, last = performance.now(), wait = 0;
    const speed = Math.max(60, len / 22);
    const frame = now => {
      if (!SR.playing) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (wait > 0) { wait -= dt; SR.raf = requestAnimationFrame(frame); return; }
      const target = stops[si] ? stops[si].at : len;
      s = Math.min(target, s + speed * dt);
      const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(len, s + 3));
      const flip = q.x < p.x ? -1 : 1;
      mover.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(flip * moverScale()).toFixed(2)} ${moverScale().toFixed(2)})`);
      const vb = SR.vb || fullVB();
      const mx = vb[2] * .28, my = vb[3] * .28;
      if (p.x < vb[0] + mx || p.x > vb[0] + vb[2] - mx || p.y < vb[1] + my || p.y > vb[1] + vb[3] - my) {
        SR.vb = [p.x - vb[2] / 2, p.y - vb[3] / 2, vb[2], vb[3]];
        setVB(SR.vb, false);
      }
      if (stops[si] && s >= stops[si].at - .5) {
        selectCity(stops[si].id, { focus: false });
        if (Prefs.get("sfx")) SFX.combo(Math.min(si, 8));
        si++; wait = 2.6;
      }
      if (s >= len - .5 && si >= stops.length) { ki++; mover.style.display = "none"; setTimeout(runLeg, 600); return; }
      SR.raf = requestAnimationFrame(frame);
    };
    const [x0, y0] = proj(cityById(stops[0].id).lon, cityById(stops[0].id).lat);
    const z = innerWidth < 700 ? 2.2 : 2.6;
    setVB([x0 - SILKMAP.w / z / 2, y0 - SILKMAP.h / z / 2, SILKMAP.w / z, SILKMAP.h / z]);
    setTimeout(() => { last = performance.now(); SR.raf = requestAnimationFrame(frame); }, 700);
  };
  runLeg();
}
const moverScale = () => 1.3 * (parseFloat(document.getElementById("srMap")?.style.getPropertyValue("--z")) || 1);
function stopJourney() {
  SR.playing = false;
  cancelAnimationFrame(SR.raf);
  const btn = document.querySelector("[data-sr-play]");
  if (btn) btn.innerHTML = `${playIcon}<span>${t("sr_play")}</span>`;
  const m = document.getElementById("srMover");
  if (m) m.style.display = "none";
}

/* ---------- events ---------- */
app.addEventListener("click", e => {
  const city = e.target.closest(".sr-city");
  if (city && !SR.dragged) { selectCity(city.dataset.city); return; }
  const b = e.target.closest("[data-sr-route],[data-sr-play],[data-sr-zoom],[data-sr-step]");
  if (!b) return;
  if (b.dataset.srRoute) {
    SR.route = b.dataset.srRoute;
    b.parentNode.querySelectorAll("button").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    document.querySelector(".sr-routes").dataset.show = SR.route;
    if (SR.playing) stopJourney();
    SFX.tap(); return;
  }
  if (b.dataset.srPlay !== undefined) return playJourney();
  if (b.dataset.srZoom !== undefined) { zoomBy(+b.dataset.srZoom); return; }
  if (b.dataset.srStep) {
    const list = tourList();
    const i = list.indexOf(SR.sel);
    selectCity(list[(i + +b.dataset.srStep + list.length) % list.length]);
  }
});
app.addEventListener("keydown", e => {
  const city = e.target.closest?.(".sr-city");
  if (city && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectCity(city.dataset.city); }
});

/* Drag to pan, double-click to zoom in. */
app.addEventListener("pointerdown", e => {
  const svg = e.target.closest("#srSvg");
  if (!svg || e.button !== 0) return;
  SR.drag = { x: e.clientX, y: e.clientY, vb: (SR.vb || fullVB()).slice(), k: unitsPerPx(), id: e.pointerId };
  SR.dragged = false;
});
window.addEventListener("pointermove", e => {
  if (!SR.drag || e.pointerId !== SR.drag.id) return;
  const dx = e.clientX - SR.drag.x, dy = e.clientY - SR.drag.y;
  if (!SR.dragged && Math.hypot(dx, dy) < 6) return;
  if (!SR.dragged) { SR.dragged = true; document.getElementById("srSvg")?.setPointerCapture?.(e.pointerId); if (SR.playing) stopJourney(); }
  const v = SR.drag.vb;
  setVB([v[0] - dx * SR.drag.k, v[1] - dy * SR.drag.k, v[2], v[3]], false);
});
window.addEventListener("pointerup", () => { if (SR.drag) { SR.drag = null; setTimeout(() => (SR.dragged = false), 0); } });
app.addEventListener("dblclick", e => {
  const svg = e.target.closest("#srSvg");
  if (!svg || e.target.closest(".sr-city")) return;
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  zoomBy(1.8, p.x, p.y);
});

Hooks.leave.push(() => { stopJourney(); SR.vb = null; });
window.addEventListener("resize", () => { if (document.getElementById("srSvg")) scaleLabels(); });
Hooks.mount.push(base => {
  if (base !== "silkroad" || typeof SILKMAP === "undefined") return;
  SR.vb = fullVB(); scaleLabels();
  if (SR.sel) focusCity(SR.sel);
});
