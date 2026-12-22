/* Four short games built on the atlas words: Wall Defense, Tone Sniper, Memory Match and Speed Sprint. */

const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const GAME_DECKS = ["all", "culture", "egypt", "business"];
const gameWords = () => ITEMS.filter(x => x.kind === "term" && (Prefs.get("gameDeck") === "all" || x.deck === Prefs.get("gameDeck")));

/* Single characters with a sure tone, for Tone Sniper. Characters with several readings are left out. */
const TONE_CHARS = (() => {
  const skip = new Set([..."一不长行乐重还得了地的着数调处差当种只都为相间少要觉角空朝降藏落省传参几分正量假教"]);
  const map = new Map();
  for (const x of ITEMS) {
    const ct = PY.charTones(x.zh, x.py);
    if (!ct) continue;
    for (const [ch, tone, syl] of ct) {
      if (skip.has(ch) || tone > 4) continue;
      const prev = map.get(ch);
      if (prev && prev.tone !== tone) { prev.bad = true; continue; }
      if (!prev) map.set(ch, { ch, tone, syl: syl.toLowerCase(), from: x });
    }
  }
  return [...map.values()].filter(c => !c.bad);
})();

const GAMES = [
  { id: "defense", best: () => Progress.stats().bestDefense || 0 },
  { id: "tones", best: () => Progress.stats().bestTones || 0, max: 10 },
  { id: "memory", best: () => Progress.stats().bestMemory, low: true },
  { id: "sprint", best: () => Progress.stats().bestSprint || 0 }
].map(g => ({
  ...g,
  bestLabel() {
    const b = g.best();
    if (b === undefined || (!g.low && !b)) return t("noScore");
    return tf("bestIs", { n: g.max ? `${b}/${g.max}` : b });
  }
}));

/* Card art for each game, drawn with the atlas palette. */
const GAME_ART = {
  defense: `<svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="86" cy="30" r="16" class="ga-sun"/><path d="M0 62l16-8 14 4 20-10 18 8 20-9 32 8v25H0z" class="ga-hill"/><path d="M0 66h120v14H0z" class="ga-wall"/><path d="M8 60h8v6H8zM28 60h8v6h-8zM48 60h8v6h-8zM68 60h8v6h-8zM88 60h8v6h-8zM108 60h8v6h-8z" class="ga-wall"/><g class="ga-kite"><path d="M38 14l10 9-10 13-10-13z"/><path d="M38 36q-3 8 2 14" fill="none"/></g><g class="ga-kite k2"><path d="M70 6l7 6-7 9-7-9z"/></g></svg>`,
  tones: `<svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="60" cy="40" r="30" class="ga-ring"/><circle cx="60" cy="40" r="17" class="ga-ring"/><path d="M60 4v14M60 62v14M24 40h14M82 40h14" class="ga-ring"/><path d="M46 52 C52 40 64 30 76 26" class="ga-tone"/></svg>`,
  memory: `<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="14" y="16" width="34" height="48" rx="6" class="ga-card back" transform="rotate(-8 31 40)"/><rect x="44" y="12" width="34" height="48" rx="6" class="ga-card"/><text x="61" y="44" class="ga-zh">茶</text><rect x="74" y="18" width="34" height="48" rx="6" class="ga-card back" transform="rotate(9 91 42)"/></svg>`,
  sprint: `<svg viewBox="0 0 120 80" aria-hidden="true"><circle cx="60" cy="44" r="28" class="ga-ring"/><path d="M60 44V26M60 44l12 8" class="ga-hand"/><path d="M54 10h12M60 10v6" class="ga-ring"/><path d="M14 30h18M8 44h20M14 58h18" class="ga-speed"/></svg>`,
  cards: `<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="30" y="18" width="46" height="54" rx="7" class="ga-card back" transform="rotate(-10 53 45)"/><rect x="44" y="10" width="46" height="54" rx="7" class="ga-card"/><text x="67" y="46" class="ga-zh">学</text></svg>`
};

/* ---------- shared frame ---------- */
let G = null; // the running game: { stop() }
const stopGame = () => { if (G && G.stop) G.stop(); G = null; };

function gameShell(id) {
  return `${subHead(t("g_" + id), t("g_" + id + "_sub"))}
  <section class="wrap page game" data-game="${id}"><div id="gameBox"></div></section>`;
}
const box = () => document.getElementById("gameBox");

function deckPicker() {
  return `<div class="g-deck"><span>${t("deckFor")}</span><div class="seg">${GAME_DECKS.map(d =>
    `<button type="button" data-gdeck="${d}" class="${Prefs.get("gameDeck") === d ? "on" : ""}" aria-pressed="${Prefs.get("gameDeck") === d}">${t("deck_" + d)}</button>`).join("")}</div></div>`;
}

function hud(items) {
  return `<div class="hud">${items.map(([k, v, cls = ""]) => `<span class="${cls}"><small>${t(k)}</small><b>${v}</b></span>`).join("")}</div>`;
}

function intro(id, art, body) {
  const g = GAMES.find(x => x.id === id);
  return `<div class="g-intro">
    <div class="g-intro-art g-${id}">${art}</div>
    <div class="g-intro-text">${body}
      ${deckPicker()}
      <div class="g-go"><button type="button" class="btn red" data-gstart>${t(id === "defense" ? "d_go" : id === "tones" ? "ts_go" : id === "memory" ? "mm_go" : "sp_go")} ${arrow}</button>
      <span class="muted">${g.bestLabel()}</span></div>
    </div>
  </div>`;
}

function wordChip(x) {
  return `<a href="#term-${x.id}" class="w-chip"><b lang="zh-CN">${x.zh}</b>${PY.html(x.py)}<small${glossAttrs(gloss(x))}>${gloss(x)}</small></a>`;
}

function gameOver({ id, title, score, unit, isBest, facts = [], words = [], wordsTitle = t("missedWords") }) {
  const g = GAMES.find(x => x.id === id);
  if (!box()) return;
  box().innerHTML = `<div class="g-over">
    <span class="g-over-seal" aria-hidden="true">${isBest ? "冠" : "终"}</span>
    <h2>${title}</h2>
    <p class="g-score"><b>${score}</b><span>${unit}</span></p>
    ${isBest ? `<p class="g-best">${t("newBest")}</p>` : `<p class="muted">${g.bestLabel()}</p>`}
    ${facts.length ? `<ul class="g-facts">${facts.map(([k, v]) => `<li><b>${v}</b><span>${t(k)}</span></li>`).join("")}</ul>` : ""}
    ${words.length ? `<h3>${wordsTitle}</h3><div class="w-chips">${words.map(wordChip).join("")}</div>` : ""}
    <div class="g-go center"><button type="button" class="btn red" data-gstart>${t("playAgain")}</button><a href="#learn" class="ghost-btn strong">${t("backToLearn")}</a></div>
  </div>`;
  Progress.bump("gamesPlayed");
  if (isBest) { SFX.win(); confetti(); } else SFX.lose();
  box().querySelector("[data-gstart]")?.focus({ preventScroll: true });
}

/* ---------- Wall Defense ---------- */
const WALL_Y = 80, KILLS_PER_WAVE = 8;
/* Seconds with a localized unit: 12s, 12秒, 12 ث. */
const secs = n => state.lang === "zh" ? `${n}秒` : state.lang === "ar" ? `${n} ث` : `${n}s`;

const Defense = {
  introHTML() {
    return intro("defense", `<div class="dw-demo"><span class="kite still"><b lang="zh-CN">春节</b><small>${PY.html("chūnjié")}</small></span></div>`,
      `<h2>${t("d_h")}</h2><p>${t("d_p")}</p>
      <ul class="rules"><li>${t("d_r1")}</li><li>${t("d_r2")}</li><li>${t("d_r3")}</li></ul>
      <label class="check"><input type="checkbox" id="dwTrain"> ${t("d_train")}</label>`);
  },
  start() {
    const words = gameWords().map(x => ({ ...x, plain: PY.toneless(x.py) }));
    const training = !!document.getElementById("dwTrain")?.checked;
    const s = { status: "play", enemies: [], score: 0, combo: 0, bestCombo: 0, lives: 3, wave: 1, kills: 0, waveKills: 0, spawn: .5, deck: shuffle(words), missed: [], id: 1, bannerT: 0 };
    box().innerHTML = `${hud([["score", 0], ["wave", 1], ["combo", "–"]])}
      <div class="arena" id="arena">
        <div class="dw-sky" aria-hidden="true"><i class="dw-sun"></i>
          <svg class="dw-hills" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 120V70l40-22 38 18 52-40 46 30 40-24 56 34 44-28 42 26 42-18v84z" class="h1"/><path d="M0 120V92l56-18 50 14 62-26 50 22 58-18 54 20 70-16v70z" class="h2"/></svg>
        </div>
        <svg class="dw-shots" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="dw-field"></div>
        <svg class="dw-wall" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
          <defs><pattern id="dwBrick" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#8c7350"/><path d="M0 .5H24M0 6.5H24M12 .5V6.5M.5 6.5V12M23.5 6.5V12" stroke="#5a4528" stroke-width="1"/></pattern></defs>
          <path d="M0 22h400v58H0z" fill="url(#dwBrick)"/><path d="M0 22h400" stroke="#d9c08d" stroke-width="3"/>
          ${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 20 + 3}" y="12" width="12" height="11" fill="#8c7350" stroke="#5a4528"/>`).join("")}
          <g class="towers"></g>
        </svg>
        <div class="dw-banner" hidden></div>
      </div>
      <form class="dw-input" id="dwForm" autocomplete="off">
        <input id="dwIn" placeholder="${esc(t("d_type"))}" autocapitalize="none" spellcheck="false" aria-label="${esc(t("d_type"))}" dir="ltr">
        <span class="dw-lives" aria-label="3"><i class="on"></i><i class="on"></i><i class="on"></i></span>
      </form>`;
    const arena = document.getElementById("arena");
    const field = arena.querySelector(".dw-field");
    const shots = arena.querySelector(".dw-shots");
    const banner = arena.querySelector(".dw-banner");
    const input = document.getElementById("dwIn");
    const els = new Map();
    const drawTowers = () => {
      arena.querySelector(".towers").innerHTML = [66, 200, 334].map((x, i) => {
        const up = i < s.lives;
        return `<g transform="translate(${x - 26} 0)">${up
          ? `<rect x="4" y="-14" width="44" height="40" fill="#a3865b" stroke="#5a4528"/><path d="M-6 -12 Q8 -14 14 -26 L26 -38 L38 -26 Q44 -14 58 -12 Z" fill="#a3221f"/><rect x="20" y="0" width="12" height="14" rx="6" fill="#2a1d12"/>`
          : `<rect x="4" y="8" width="44" height="18" fill="#4d4237" stroke="#5a4528"/><path d="M6 8 l8 -6 l6 5 l9 -8 l7 7 l8 -4 v6 z" fill="#3a3129"/>`}</g>`;
      }).join("");
      document.querySelectorAll(".dw-lives i").forEach((el, i) => el.classList.toggle("on", i < s.lives));
    };
    drawTowers();
    const setHud = () => {
      const mult = Math.min(4, 1 + Math.floor(s.combo / 5));
      const h = box().querySelectorAll(".hud b");
      h[0].textContent = s.score; h[1].textContent = s.wave;
      h[2].textContent = s.combo ? `${s.combo} · \u2066×${mult}\u2069` : "–";
      h[2].parentNode.classList.toggle("hot", s.combo >= 5);
    };
    const burst = (x, y, text, bad) => {
      const b = document.createElement("span");
      b.className = "burst" + (bad ? " bad" : "");
      b.style.left = x + "%"; b.style.top = y + "%";
      b.textContent = text;
      arena.appendChild(b);
      setTimeout(() => b.remove(), 950);
    };
    const showBanner = (html, paused) => { banner.innerHTML = html; banner.hidden = false; banner.classList.toggle("paused", !!paused); };
    const hideBanner = () => { banner.hidden = true; };

    const end = () => {
      s.status = "over";
      cancelAnimationFrame(raf);
      const isBest = Progress.best("bestDefense", s.score);
      Progress.addPoints(Math.min(15, 2 + s.kills));
      const missed = [...new Map(s.missed.map(w => [w.id, w])).values()].slice(0, 8);
      setTimeout(() => gameOver({ id: "defense", title: t("d_over"), score: s.score, unit: t("score"), isBest: isBest && s.score > 0,
        facts: [["d_reached", s.wave], ["d_kites", s.kills], ["d_combo", s.bestCombo]], words: missed }), 500);
    };

    const fire = value => {
      if (s.status !== "play") return false;
      const plain = PY.toneless(value);
      if (!plain) return false;
      const targets = s.enemies.filter(e => e.word.plain === plain).sort((a, b) => b.y - a.y);
      if (!targets.length) return false;
      const e = targets[0];
      const hinted = training || e.y > WALL_Y / 2;
      s.enemies = s.enemies.filter(x => x !== e);
      els.get(e.id)?.classList.add("down");
      setTimeout(() => { els.get(e.id)?.remove(); els.delete(e.id); }, 300);
      s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      const mult = Math.min(4, 1 + Math.floor(s.combo / 5));
      const pts = (hinted ? 5 : 10) * s.wave * mult;
      s.score += pts; s.kills++; s.waveKills++;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", 50); line.setAttribute("y1", WALL_Y + 4); line.setAttribute("x2", e.x); line.setAttribute("y2", e.y);
      shots.appendChild(line);
      setTimeout(() => line.remove(), 350);
      burst(e.x, e.y, "+" + pts);
      SFX.combo(s.combo);
      speak(e.word.zh);
      if (s.waveKills >= KILLS_PER_WAVE) {
        s.wave++; s.waveKills = 0; s.status = "wave"; s.bannerT = 1.9;
        const msgs = t("d_waves");
        showBanner(`<small>${t("wave")}</small><b>${s.wave}</b><span>${msgs[Math.min(s.wave, msgs.length - 1)]}</span>`);
        setTimeout(() => SFX.gong(), 120);
      }
      setHud();
      return true;
    };

    input.addEventListener("input", () => { if (fire(input.value)) input.value = ""; });
    document.getElementById("dwForm").addEventListener("submit", e => {
      e.preventDefault();
      if (!input.value.trim()) return;
      if (!fire(input.value)) { input.classList.remove("wrong"); void input.offsetWidth; input.classList.add("wrong"); SFX.bad(); s.combo = 0; setHud(); }
      input.value = "";
    });
    arena.addEventListener("click", () => input.focus());

    const pause = () => { if (s.status === "play") { s.status = "paused"; showBanner(`<b>${t("paused")}</b><button type="button" class="btn red" data-dwresume>${t("resume")}</button>`, true); } };
    const resume = () => { if (s.status === "paused") { s.status = "play"; hideBanner(); last = performance.now(); input.focus(); } };
    banner.addEventListener("click", e => { if (e.target.closest("[data-dwresume]")) resume(); });
    const onKey = e => { if (e.key === "Escape") { s.status === "paused" ? resume() : pause(); } };
    const onVis = () => { if (document.hidden) pause(); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVis);

    let raf = 0, last = performance.now();
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      if (s.status === "wave") { s.bannerT -= dt; if (s.bannerT <= 0) { s.status = "play"; hideBanner(); } }
      if (s.status === "play") {
        s.spawn -= dt;
        if (s.spawn <= 0 && s.enemies.length < Math.min(2 + s.wave, 7)) {
          if (!s.deck.length) s.deck = shuffle(words);
          const onField = new Set(s.enemies.map(e => e.word.plain));
          let word = s.deck.pop();
          for (let k = 0; k < 6 && onField.has(word.plain); k++) { s.deck.unshift(word); word = s.deck.pop(); }
          const len = word.plain.length;
          const e = { id: s.id++, word, x: 12 + Math.random() * 76, y: -8, sway: Math.random() * 6.28,
            speed: Math.max(2.4, 3.6 + s.wave * .9 + Math.random() * 1.4 - Math.max(0, len - 6) * .14) };
          s.enemies.push(e);
          const el = document.createElement("div");
          el.className = "kite";
          el.innerHTML = `<b lang="zh-CN">${word.zh}</b><small>${PY.html(word.py)}</small>`;
          field.appendChild(el);
          els.set(e.id, el);
          s.spawn = Math.max(1, 3.2 - s.wave * .28) * (.75 + Math.random() * .5);
        }
        for (const e of s.enemies) { e.y += e.speed * dt; e.sway += dt * 1.6; }
        const hit = s.enemies.filter(e => e.y >= WALL_Y);
        if (hit.length) {
          s.enemies = s.enemies.filter(e => e.y < WALL_Y);
          s.lives -= hit.length; s.combo = 0;
          s.missed.push(...hit.map(e => e.word));
          hit.forEach(e => { burst(e.x, WALL_Y - 6, e.word.py, true); els.get(e.id)?.remove(); els.delete(e.id); });
          arena.classList.remove("shake"); void arena.offsetWidth; arena.classList.add("shake");
          SFX.hit(); drawTowers(); setHud();
          if (s.lives <= 0) return end();
        }
      }
      for (const e of s.enemies) {
        const el = els.get(e.id);
        if (!el) continue;
        el.style.left = (e.x + Math.sin(e.sway) * 1.4) + "%";
        el.style.top = e.y + "%";
        el.style.setProperty("--danger", Math.max(0, (e.y - WALL_Y * .55) / (WALL_Y * .45)).toFixed(2));
        el.classList.toggle("hint", training || e.y > WALL_Y / 2);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    SFX.gong();
    setTimeout(() => input.focus(), 60);
    return { stop() { s.status = "over"; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); } };
  }
};

/* ---------- Tone Sniper ---------- */
const ROUNDS = 10;
const Tones = {
  introHTML() {
    return intro("tones", `<div class="ts-demo">${[1, 2, 3, 4].map(n => PY.contour(n, 70, 48)).join("")}</div>`,
      `<h2>${t("ts_h")}</h2><p>${t("ts_p")}</p><p class="muted g-keys">${t("ts_keys")}</p>`);
  },
  start() {
    const pool = TONE_CHARS.filter(c => Prefs.get("gameDeck") === "all" || c.from.deck === Prefs.get("gameDeck"));
    const rounds = shuffle(pool.length >= ROUNDS ? pool : TONE_CHARS).slice(0, ROUNDS);
    let i = 0, picked = null, timer = 0;
    const log = [];
    const name = n => t("tone" + n);
    const draw = () => {
      const c = rounds[i];
      const right = log.filter(l => l.ok).length;
      box().innerHTML = `${hud([["round", `${i + 1}/${rounds.length}`], ["right", right]])}
      <div class="ts-stage">
        <div class="ts-dots" aria-hidden="true">${rounds.map((_, k) => `<i class="${k < log.length ? (log[k].ok ? "ok" : "no") : k === i ? "now" : ""}"></i>`).join("")}</div>
        <button type="button" class="ts-target${picked !== null ? (picked === c.tone ? " ok" : " no") : ""}" data-tsay aria-label="${t("tapToHear")}">
          ${picked === null ? `<svg viewBox="0 0 100 100" class="crosshair" aria-hidden="true"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="22"/><path d="M50 2v20M50 78v20M2 50h20M78 50h20"/><path d="M40 42v16h7l9 7V35l-9 7z" class="ch-sp"/></svg>`
            : `<span class="ts-reveal"><b lang="zh-CN">${c.ch}</b>${PY.html(c.syl)}<small>${tf("ts_from", { word: c.from.zh })}</small></span>`}
        </button>
        <p class="ts-msg">${picked === null ? t("ts_q") : tf(picked === c.tone ? "ts_yes" : "ts_no", { n: c.tone, name: name(c.tone) })}</p>
        <div class="ts-options">${[1, 2, 3, 4].map(n => {
          const st = picked === null ? "" : n === c.tone ? "ok" : n === picked ? "no" : "dim";
          return `<button type="button" class="ts-opt t${n} ${st}" data-tone="${n}" ${picked !== null ? "disabled" : ""}>${PY.contour(n, 74, 50)}<b>${tf("toneN", { n })}</b><small>${name(n)}</small><kbd>${n}</kbd></button>`;
        }).join("")}</div>
        ${picked !== null ? `<button type="button" class="btn red wide" data-tsnext>${i + 1 >= rounds.length ? t("results") : t("next")} <kbd>Enter</kbd></button>` : ""}
      </div>`;
      if (picked !== null) box().querySelector("[data-tsnext]")?.focus({ preventScroll: true });
    };
    const next = () => {
      clearTimeout(timer);
      if (i + 1 >= rounds.length) {
        const right = log.filter(l => l.ok).length;
        const isBest = Progress.best("bestTones", right);
        Progress.addPoints(right);
        return gameOver({ id: "tones", title: t(right === ROUNDS ? "ts_perfect" : right >= 7 ? "ts_sharp" : "ts_keep"), score: `${right}/${ROUNDS}`, unit: t("ts_unit"),
          isBest: isBest && right > 0, words: [...new Map(log.filter(l => !l.ok).map(l => [l.c.from.id, l.c.from])).values()] });
      }
      i++; picked = null; draw();
      setTimeout(() => speak(rounds[i].ch), 280);
    };
    const choose = n => {
      if (picked !== null) return;
      const c = rounds[i];
      picked = n;
      const ok = n === c.tone;
      log.push({ c, ok });
      ok ? SFX.good() : SFX.bad();
      draw();
      timer = setTimeout(next, ok ? 1300 : 2400);
    };
    const onClick = e => {
      const el = e.target.closest("[data-tone],[data-tsay],[data-tsnext]");
      if (!el) return;
      if (el.dataset.tone) choose(+el.dataset.tone);
      else if (el.dataset.tsay !== undefined) speak(rounds[i].ch);
      else next();
    };
    const onKey = e => {
      if (e.target.closest("input, textarea") || document.querySelector(".overlay")) return;
      if (/^[1-4]$/.test(e.key)) choose(+e.key);
      else if (e.key.toLowerCase() === "r") speak(rounds[i].ch);
      else if (e.key === "Enter" && picked !== null) { e.preventDefault(); next(); }
    };
    box().addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    draw();
    setTimeout(() => speak(rounds[0].ch), 300);
    SFX.tap();
    return { stop() { clearTimeout(timer); box()?.removeEventListener("click", onClick); window.removeEventListener("keydown", onKey); } };
  }
};

/* ---------- Memory Match ---------- */
const Memory = {
  introHTML() {
    const tea = state.lang === "en" ? "Tea" : "شاي";
    return intro("memory", `<div class="mm-demo"><span class="mm-card face"><b lang="zh-CN">茶</b></span><span class="mm-card"></span><span class="mm-card face gl"><small${glossAttrs(tea)}>${tea}</small></span></div>`,
      `<h2>${t("mm_h")}</h2><p>${t("mm_p")}</p>`);
  },
  start() {
    const words = shuffle(gameWords()).slice(0, 8);
    const cards = shuffle(words.flatMap(w => [{ w, side: "zh" }, { w, side: "gl" }])).map((c, k) => ({ ...c, k }));
    let open = [], moves = 0, found = 0, lock = false;
    const t0 = Date.now();
    box().innerHTML = `${hud([["moves", 0], ["pairs", `0/${words.length}`]])}
      <div class="mm-grid">${cards.map(c => `<button type="button" class="mm" data-mm="${c.k}" aria-label="?">
        <span class="mm-in"><span class="mm-back" aria-hidden="true"><svg viewBox="0 0 64 60"><use href="#none"/></svg></span>
        <span class="mm-face ${c.side}">${c.side === "zh" ? `<b lang="zh-CN">${c.w.zh}</b>`
          : `${c.w.img ? photo(c.w.img, "mm-ph", c.w.zh.charAt(0)) : ""}<small${glossAttrs(gloss(c.w))}>${gloss(c.w)}</small>`}</span></span></button>`).join("")}</div>`;
    const logo = document.querySelector(".topbar .logo").innerHTML;
    box().querySelectorAll(".mm-back svg").forEach(s => (s.innerHTML = logo));
    const setHud = () => { const h = box().querySelectorAll(".hud b"); h[0].textContent = moves; h[1].textContent = `${found}/${words.length}`; };
    const onClick = e => {
      const el = e.target.closest("[data-mm]");
      if (!el || lock || el.classList.contains("up") || el.classList.contains("done")) return;
      const c = cards[+el.dataset.mm];
      el.classList.add("up");
      el.setAttribute("aria-label", c.side === "zh" ? c.w.zh : gloss(c.w));
      SFX.flip();
      open.push({ c, el });
      if (c.side === "zh") speak(c.w.zh);
      if (open.length < 2) return;
      moves++;
      const [a, b] = open;
      open = [];
      if (a.c.w.id === b.c.w.id && a.c.side !== b.c.side) {
        found++;
        setTimeout(() => { a.el.classList.add("done"); b.el.classList.add("done"); SFX.combo(found); }, 250);
        Progress.addPoints(1);
        if (found === words.length) {
          const isBest = Progress.low("bestMemory", moves);
          setTimeout(() => gameOver({ id: "memory", title: t("mm_done"), score: moves, unit: t("mm_unit"), isBest,
            facts: [["time", secs(Math.round((Date.now() - t0) / 1000))], ["pairs", words.length]], words, wordsTitle: t("words") }), 900);
        }
      } else {
        lock = true;
        setTimeout(() => { a.el.classList.remove("up"); b.el.classList.remove("up"); a.el.setAttribute("aria-label", "?"); b.el.setAttribute("aria-label", "?"); lock = false; SFX.tap(); }, 950);
      }
      setHud();
    };
    box().addEventListener("click", onClick);
    SFX.flip();
    return { stop() { box()?.removeEventListener("click", onClick); } };
  }
};

/* ---------- Speed Sprint ---------- */
const Sprint = {
  introHTML() {
    return intro("sprint", `<div class="sp-demo"><span class="sp-clock">60</span></div>`, `<h2>${t("sp_h")}</h2><p>${t("sp_p")}</p>`);
  },
  start() {
    const words = gameWords();
    const all = ITEMS.filter(x => x.kind === "term");
    let left = 60, right = 0, streak = 0, bestStreak = 0, answered = false, deck = shuffle(words), q = null, timer = 0, last = Date.now();
    const missed = [];
    const ask = () => {
      if (!deck.length) deck = shuffle(words);
      const w = deck.pop();
      const others = shuffle(all.filter(x => x.id !== w.id && gloss(x) !== gloss(w)));
      const opts = [w];
      for (const o of others) { if (opts.length >= 4) break; if (!opts.some(p => gloss(p) === gloss(o))) opts.push(o); }
      q = { w, opts: shuffle(opts) };
      answered = false;
      draw();
    };
    const draw = () => {
      const mult = Math.min(4, 1 + Math.floor(streak / 4));
      box().innerHTML = `${hud([["time", secs(Math.ceil(left)), left <= 10 ? "hot" : ""], ["right", right], ["combo", streak ? `${streak} · \u2066×${mult}\u2069` : "–", streak >= 4 ? "hot" : ""]])}
        <div class="sp-bar"><i style="width:${(left / 60) * 100}%"></i></div>
        <div class="sp-stage">
          <b class="sp-zh" lang="zh-CN">${q.w.zh}</b>
          <p class="sp-py">${answered ? PY.html(q.w.py) : "&nbsp;"}</p>
          <div class="sp-opts">${q.opts.map((o, k) => `<button type="button" class="sp-opt" data-sp="${k}"><kbd>${k + 1}</kbd><span${glossAttrs(gloss(o))}>${gloss(o)}</span></button>`).join("")}</div>
        </div>`;
    };
    const choose = k => {
      if (answered || !q) return;
      answered = true;
      const o = q.opts[k];
      const ok = o.id === q.w.id;
      if (ok) { right++; streak++; bestStreak = Math.max(bestStreak, streak); SFX.combo(streak); Progress.addPoints(1); }
      else { streak = 0; left = Math.max(0, left - 3); missed.push(q.w); SFX.bad(); }
      draw();
      const btns = box().querySelectorAll(".sp-opt");
      q.opts.forEach((p, i) => btns[i].classList.add(p.id === q.w.id ? "ok" : i === k ? "no" : "dim"));
      setTimeout(() => { if (left > 0) ask(); }, ok ? 450 : 1100);
    };
    const end = () => {
      clearInterval(timer);
      const isBest = Progress.best("bestSprint", right);
      gameOver({ id: "sprint", title: t("sp_over"), score: right, unit: t("sp_unit"), isBest: isBest && right > 0,
        facts: [["d_combo", bestStreak]], words: [...new Map(missed.map(w => [w.id, w])).values()].slice(0, 8) });
    };
    const tick = () => {
      const now = Date.now();
      if (!document.hidden) left -= (now - last) / 1000;
      last = now;
      if (left <= 0) { left = 0; return end(); }
      const h = box()?.querySelector(".hud b");
      if (h) { h.textContent = secs(Math.ceil(left)); h.parentNode.classList.toggle("hot", left <= 10); }
      const bar = box()?.querySelector(".sp-bar i");
      if (bar) bar.style.width = (left / 60) * 100 + "%";
    };
    const onClick = e => { const el = e.target.closest("[data-sp]"); if (el) choose(+el.dataset.sp); };
    const onKey = e => { if (!document.querySelector(".overlay") && /^[1-4]$/.test(e.key)) choose(+e.key - 1); };
    box().addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    ask();
    timer = setInterval(tick, 100);
    SFX.gong();
    return { stop() { clearInterval(timer); box()?.removeEventListener("click", onClick); window.removeEventListener("keydown", onKey); } };
  }
};

/* ---------- routes ---------- */
const GAME_IMPL = { defense: Defense, tones: Tones, memory: Memory, sprint: Sprint };
for (const id in GAME_IMPL) {
  routes["play-" + id] = () => gameShell(id);
  NAV_OF["play-" + id] = "learn";
}
let gameId = null;
function showIntro(id) { stopGame(); gameId = id; box().innerHTML = GAME_IMPL[id].introHTML(); }

Hooks.leave.push(stopGame);
Hooks.mount.push(base => { if (base.startsWith("play-")) showIntro(base.slice(5)); });

app.addEventListener("click", e => {
  const el = e.target.closest("[data-gstart],[data-gdeck]");
  if (!el || !gameId) return;
  if (el.dataset.gdeck) {
    Prefs.set("gameDeck", el.dataset.gdeck);
    SFX.tap();
    el.parentNode.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b === el); b.setAttribute("aria-pressed", b === el); });
    return;
  }
  stopGame();
  G = GAME_IMPL[gameId].start();
  document.querySelector(".game")?.scrollIntoView({ block: "start", behavior: "smooth" });
});
