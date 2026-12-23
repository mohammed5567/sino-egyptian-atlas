/* Studio: wires the three studio pages into the atlas (routes, home, Learn & Play, passport, credits). */

Object.assign(UI.en, { libs_ne: "Coastlines, rivers and borders of the Silk Road map" });
Object.assign(UI.zh, { libs_ne: "丝绸之路地图的海岸线、河流和国界" });
Object.assign(UI.ar, { libs_ne: "السواحل والأنهار والحدود في خريطة طريق الحرير" });
LIBS.push(["Natural Earth", "libs_ne", "Public domain", "https://www.naturalearthdata.com/about/terms-of-use/", "https://www.naturalearthdata.com"]);

Object.assign(routes, { name: viewName, silkroad: viewSilk, speak: viewSpeak });
Object.assign(NAV_OF, { name: "learn", silkroad: "learn", speak: "learn" });

STAMPS.push(
  { id: "cartouche", kind: "eg", g: "\u{13377}", test: s => (s.st.namesMade || 0) >= 1,
    en: ["Royal cartouche", "Write a name in hieroglyphs"], zh: ["王名圈", "用象形文字写一个名字"], ar: ["الخرطوش الملكي", "اكتب اسمًا بالهيروغليفية"] },
  { id: "caravan", kind: "cn", g: "驼", test: () => Progress.set("cities").size >= 5,
    en: ["Caravan", "Explore 5 cities on the Silk Road"], zh: ["驼队", "探索丝绸之路上的5座城市"], ar: ["القافلة", "استكشف 5 مدن على طريق الحرير"] },
  { id: "silkroad", kind: "both", g: "\u{1329D}", g2: "丝", test: () => Progress.set("cities").size >= CITIES.length,
    en: ["Whole Silk Road", "Explore every city on the map"], zh: ["丝路全程", "探索地图上的所有城市"], ar: ["طريق الحرير كاملًا", "استكشف كل مدن الخريطة"] },
  { id: "firstWords", kind: "cn", g: "说", test: s => (s.st.speakGood || 0) >= 1,
    en: ["First words", "Say a word well enough to be understood"], zh: ["开口说", "说对一个词"], ar: ["أول كلمات", "انطق كلمة بشكل مفهوم"] },
  { id: "orator", kind: "eg", g: "\u{13001}", test: s => (s.st.speakGood || 0) >= 25,
    en: ["Orator", "Say 25 words well"], zh: ["演说家", "说对25个词"], ar: ["الخطيب", "انطق 25 كلمة بإتقان"] }
);

const STUDIO = [
  { id: "name", img: "images/hieroglyphs.jpg", art: () => `<span class="st-art-name"><b lang="egy">${["m", "w", "h", "m", "d"].map(k => SIGNS[k][0]).join("")}</b><i lang="zh-CN">名</i></span>`, title: "nm_title", sub: "nm_tile" },
  { id: "silkroad", img: "images/sichouzhilu.jpg", art: () => `<svg class="st-art-map" viewBox="0 0 120 60" aria-hidden="true"><path d="M8 44 C30 20 50 46 70 26 S104 18 112 12" class="ln"/><path d="M8 50 C40 58 70 52 112 30" class="sea"/><circle cx="8" cy="47" r="4"/><circle cx="112" cy="12" r="4"/><circle cx="112" cy="30" r="4"/></svg>`, title: "sr_title", sub: "sr_tile" },
  { id: "speak", img: "images/jingju.jpg", art: () => `<span class="st-art-mic">${micIcon}<i></i><i></i></span>`, title: "sp_title", sub: "sp_tile" }
];

function studioTiles(head = true) {
  return `<section class="studio-sec${head ? " wrap" : ""}" aria-labelledby="studioH">
    <div class="sec-head"><h2 id="studioH">${t("studio")} <span class="new-badge">${t("newBadge")}</span></h2><p>${t("studioLead")}</p></div>
    <div class="studio3">${STUDIO.map((s, i) => `<a href="#${s.id}" class="stile st-${s.id}" style="--i:${i}">
      ${photo(s.img, "st-bg")}
      <span class="st-shade"></span>
      <span class="st-art">${s.art()}</span>
      <span class="st-text"><b>${t(s.title)}</b><span>${t(s.sub)}</span><em>${t("open")} ${arrow}</em></span>
    </a>`).join("")}</div>
  </section>`;
}

{
  const home = routes.home;
  routes.home = () => home().replace('<section class="lower wrap">', studioTiles() + '<section class="lower wrap">');
  const learn = routes.learn;
  routes.learn = () => learn().replace('<div class="sec-head">', studioTiles(false) + '<div class="sec-head">');
}

Hooks.mount.push(base => { if (["name", "silkroad", "speak"].includes(base)) Progress.addTo("pages", base); });
