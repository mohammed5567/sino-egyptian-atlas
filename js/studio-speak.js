/* Pronunciation practice: say a word into the microphone and see which characters were understood.
   Uses the browser's speech recognition where it exists (Chrome, Edge, Safari); elsewhere you record
   yourself, compare with the model voice and grade it yourself. */

const Recog = window.SpeechRecognition || window.webkitSpeechRecognition;
const SPK = { deck: "all", items: [], i: 0, results: [], state: "idle", heard: "", score: null, marks: null, msg: "", rec: null, stream: null, media: null, chunks: [], myURL: null, raf: 0 };
const SP_LEN = 8;
const SP_DECKS = ["all", "culture", "egypt", "business", "phrases"];

function spPool(deck) {
  const pool = (deck === "all" ? ITEMS : ITEMS.filter(x => x.deck === deck)).filter(x => [...x.zh].filter(c => PY.CJK.test(c)).length <= 8);
  const best = Store.read("speakBest", {});
  /* Words you have not said well yet come first, then a little shuffle. */
  return pool.map(x => ({ x, k: (best[x.id] ?? -1) + Math.random() * 40 })).sort((a, b) => a.k - b.k).map(r => r.x);
}

function spNewRound(list) {
  SPK.items = list || spPool(SPK.deck).slice(0, SP_LEN);
  SPK.i = 0; SPK.results = []; spResetTry();
}
function spResetTry() {
  SPK.state = "idle"; SPK.heard = ""; SPK.score = null; SPK.marks = null; SPK.msg = "";
  if (SPK.myURL) { URL.revokeObjectURL(SPK.myURL); SPK.myURL = null; }
}

const micIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v4M8.5 21.5h7"/></svg>`;
const slowIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15c1-5 5-8 9-8s7 3 7 6h2v2h-3c-1 2-3 3-6 3H6"/><circle cx="16.5" cy="11" r="1" class="fill"/><path d="M6 18l-1 2M12 18l1 2"/></svg>`;

function charsWithTones(x) {
  const ct = PY.charTones(x.zh, x.py);
  if (!ct) { let j = 0; return `<span class="sp-zh" lang="zh-CN">${[...x.zh].map(c => PY.CJK.test(c) ? `<span class="sp-ch${SPK.marks ? (SPK.marks[j++] ? " ok" : " miss") : ""}"><b>${c}</b></span>` : `<span class="sp-punct">${c}</span>`).join("")}</span>`; }
  let k = 0;
  return `<span class="sp-zh" lang="zh-CN">${[...x.zh].map(c => {
    if (!PY.CJK.test(c)) return `<span class="sp-punct">${c}</span>`;
    const [ch, tone, syl] = ct[k];
    const mark = SPK.marks ? (SPK.marks[k] ? " ok" : " miss") : "";
    k++;
    return `<span class="sp-ch t${tone}${mark}"><b>${ch}</b><small class="pinyin"><span class="t${tone}">${esc(syl)}</span></small>${PY.contour(tone, 34, 22)}</span>`;
  }).join("")}</span>`;
}

function spVerdict(s) { return s >= 100 ? t("sp_perfect") : s >= 75 ? t("sp_good") : s >= 40 ? t("sp_close") : t("sp_retry"); }
function stars(s) { const n = s >= 100 ? 3 : s >= 75 ? 2 : s >= 40 ? 1 : 0; return `<span class="sp-stars" aria-label="${n}/3">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">${starIcon}</i>`).join("")}</span>`; }

function spStage() {
  if (SPK.i >= SPK.items.length) return spSummary();
  const x = SPK.items[SPK.i];
  const best = Store.read("speakBest", {})[x.id];
  const listening = SPK.state === "listening" || SPK.state === "recording";
  return `<div class="sp-card${SPK.score !== null ? " graded" : ""}${SPK.score === 100 ? " perfect" : ""}">
    <div class="sp-top"><span class="sp-step">${tf("sp_of", { n: SPK.i + 1, m: SPK.items.length })}</span>
      <span class="sp-dots">${SPK.items.map((_, i) => `<i class="${i < SPK.i ? (SPK.results[i] >= 75 ? "good" : SPK.results[i] >= 40 ? "mid" : "bad") : i === SPK.i ? "cur" : ""}"></i>`).join("")}</span>
      ${best !== undefined ? `<span class="sp-best">${tf("sp_best", { s: best })}</span>` : "<span></span>"}</div>
    <div class="sp-word">${charsWithTones(x)}</div>
    <p class="sp-gloss">${esc(gloss(x))}<span${glossAttrs(gloss2(x))}>${esc(gloss2(x))}</span></p>
    <div class="sp-controls">
      <button type="button" class="ghost-btn" data-sp-listen="1">${speakIcon}${t("sp_listen")}</button>
      <button type="button" class="mic${listening ? " live" : ""}" data-sp-mic aria-label="${Recog ? t("sp_tap") : (listening ? t("sp_stop") : t("sp_record"))}" aria-pressed="${listening}">
        <span class="mic-ring r1"></span><span class="mic-ring r2"></span>${listening && !Recog ? `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" class="fill"/></svg>` : micIcon}
      </button>
      <button type="button" class="ghost-btn" data-sp-listen="slow">${slowIcon}${t("sp_slow")}</button>
    </div>
    <p class="sp-status" role="status">${SPK.msg ? esc(SPK.msg) : listening ? (Recog ? t("sp_listening") : t("sp_stop")) : SPK.score === null ? (Recog ? t("sp_tap") : t("sp_noSupport")) : ""}</p>
    ${SPK.score !== null ? `<div class="sp-result">
      ${stars(SPK.score)}<b class="sp-verdict">${spVerdict(SPK.score)}</b>
      ${Recog ? `<span class="sp-score">${SPK.score}%</span>` : ""}
      ${SPK.heard ? `<p class="sp-heard">${t("sp_heard")}: <b lang="zh-CN">${esc(SPK.heard)}</b></p>` : ""}
    </div>` : ""}
    ${!Recog && SPK.state === "recorded" ? `<div class="sp-self"><p>${t("sp_rate")}</p>
      <button type="button" class="ghost-btn" data-sp-self="0">${t("sp_again")}</button>
      <button type="button" class="ghost-btn" data-sp-self="60">${t("sp_almost")}</button>
      <button type="button" class="ghost-btn strong" data-sp-self="100">${t("sp_nailed")}</button></div>` : ""}
    <div class="sp-actions">
      ${SPK.myURL ? `<button type="button" class="ghost-btn" data-sp-mine>${playIcon}${t("sp_mine")}</button>` : ""}
      ${SPK.score !== null ? `<button type="button" class="ghost-btn" data-sp-retry>${t("sp_again")}</button>
        <button type="button" class="btn red" data-sp-next>${t("sp_next")} ${arrow}</button>` : `<button type="button" class="ghost-btn" data-sp-skip>${t("sp_skip")}</button>`}
    </div>
  </div>`;
}

function spSummary() {
  const avg = SPK.results.length ? Math.round(SPK.results.reduce((a, b) => a + b, 0) / SPK.results.length) : 0;
  const weak = SPK.items.filter((_, i) => (SPK.results[i] ?? 0) < 75);
  return `<div class="sp-card sp-done">
    <h2>${t("sp_done")}</h2>
    <div class="sp-avg">${ring(avg, 100, 120)}<b>${avg}%</b><span>${t("sp_avg")}</span></div>
    <ul class="sp-list">${SPK.items.map((x, i) => `<li><b lang="zh-CN">${x.zh}</b>${PY.html(x.py)}<span>${esc(gloss(x))}</span>${stars(SPK.results[i] ?? 0)}</li>`).join("")}</ul>
    <div class="sp-actions">
      ${weak.length ? `<button type="button" class="ghost-btn strong" data-sp-weak>${t("sp_retryWeak")} · ${weak.length}</button>` : ""}
      <button type="button" class="btn red" data-sp-round>${t("sp_again_all")} ${arrow}</button>
    </div>
  </div>`;
}

function viewSpeak() {
  if (!SPK.items.length) spNewRound();
  return `${subHead(t("sp_title"), t("sp_lead"))}
  <section class="wrap page speakp">
    <div class="chips deck-chips" role="group">${SP_DECKS.map(d => `<button type="button" class="chip${SPK.deck === d ? " on" : ""}" data-sp-deck="${d}" aria-pressed="${SPK.deck === d}">${t("deck_" + d)}</button>`).join("")}</div>
    <div id="spStage">${spStage()}</div>
    <p class="note">${Recog ? t("sp_privacy") : t("sp_noSupport")}</p>
  </section>`;
}

function spDraw() { const el = document.getElementById("spStage"); if (el) el.innerHTML = spStage(); }

/* ---------- scoring: which target characters appear, in order, in what was heard ---------- */
function spScore(target, heard) {
  const T = [...target].filter(c => PY.CJK.test(c)), H = [...heard].filter(c => PY.CJK.test(c));
  const dp = Array.from({ length: T.length + 1 }, () => new Array(H.length + 1).fill(0));
  for (let i = 1; i <= T.length; i++) for (let j = 1; j <= H.length; j++)
    dp[i][j] = T[i - 1] === H[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const marks = new Array(T.length).fill(false);
  for (let i = T.length, j = H.length; i > 0 && j > 0;) {
    if (T[i - 1] === H[j - 1]) { marks[i - 1] = true; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  /* Extra syllables cost a little, so a long ramble does not score full marks. */
  const extra = Math.max(0, H.length - T.length);
  const score = T.length ? Math.max(0, Math.round(100 * dp[T.length][H.length] / T.length - extra * 8)) : 0;
  return { score, marks };
}

function spGrade(score, heard = "", marks = null) {
  const x = SPK.items[SPK.i];
  SPK.score = score; SPK.heard = heard; SPK.marks = marks; SPK.state = "graded"; SPK.msg = "";
  SPK.results[SPK.i] = Math.max(SPK.results[SPK.i] ?? 0, score);
  Store.update("speakBest", {}, b => ({ ...b, [x.id]: Math.max(b[x.id] ?? 0, score) }));
  Progress.bump("speaks");
  if (score >= 75) { Progress.bump("speakGood"); Progress.addPoints(score >= 100 ? 3 : 2); }
  if (score >= 100) { SFX.win(); if (typeof confetti === "function") confetti({ count: 70, y: .4 }); }
  else if (score >= 40) SFX.good(); else SFX.bad();
  spDraw();
}

/* ---------- microphone: level meter + recording of your attempt ---------- */
async function spOpenMic() {
  try {
    SPK.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    SPK.msg = e.name === "NotFoundError" ? t("sp_noMic") : t("sp_denied");
    SPK.state = "idle"; spDraw(); return false;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    SPK.ac = SPK.ac || new AC();
    const src = SPK.ac.createMediaStreamSource(SPK.stream);
    const an = SPK.ac.createAnalyser(); an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    const tick = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0; for (const v of buf) sum += (v - 128) ** 2;
      const lvl = Math.min(1, Math.sqrt(sum / buf.length) / 40);
      document.querySelector(".mic")?.style.setProperty("--lvl", lvl.toFixed(2));
      SPK.raf = requestAnimationFrame(tick);
    };
    tick();
  } catch (e) {}
  if (window.MediaRecorder) {
    SPK.chunks = [];
    SPK.media = new MediaRecorder(SPK.stream);
    SPK.media.ondataavailable = e => e.data.size && SPK.chunks.push(e.data);
    SPK.media.onstop = () => {
      if (SPK.chunks.length) { if (SPK.myURL) URL.revokeObjectURL(SPK.myURL); SPK.myURL = URL.createObjectURL(new Blob(SPK.chunks, { type: SPK.media.mimeType })); }
      if (!Recog && SPK.state === "recording") { SPK.state = "recorded"; }
      spDraw();
    };
    SPK.media.start();
  }
  return true;
}
function spCloseMic() {
  cancelAnimationFrame(SPK.raf);
  try { if (SPK.media && SPK.media.state !== "inactive") SPK.media.stop(); } catch (e) {}
  SPK.stream?.getTracks().forEach(tr => tr.stop());
  SPK.stream = null;
}

async function spStart() {
  if (SPK.state === "listening" || SPK.state === "recording") return spStop();
  spResetTry();
  if (!navigator.mediaDevices?.getUserMedia && !Recog) { SPK.msg = t("sp_noMic"); spDraw(); return; }
  speechSynthesis?.cancel();
  SPK.state = Recog ? "listening" : "recording";
  spDraw();
  const ok = navigator.mediaDevices?.getUserMedia ? await spOpenMic() : true;
  if (!ok) return;
  SFX.tap();
  if (!Recog) { SPK.autoStop = setTimeout(spStop, 6000); return; }
  const r = new Recog();
  SPK.rec = r;
  r.lang = "zh-CN"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  let finalDone = false;
  r.onresult = e => {
    const res = e.results[e.results.length - 1];
    const target = SPK.items[SPK.i].zh;
    if (!res.isFinal) { SPK.msg = `${t("sp_heard")}: ${res[0].transcript}`; const s = document.querySelector(".sp-status"); if (s) s.textContent = SPK.msg; return; }
    finalDone = true;
    let best = { score: -1 };
    for (let k = 0; k < res.length; k++) {
      const sc = spScore(target, res[k].transcript);
      if (sc.score > best.score) best = { ...sc, heard: res[k].transcript };
    }
    spCloseMic();
    spGrade(best.score, best.heard, best.marks);
  };
  r.onerror = e => {
    finalDone = true;
    spCloseMic();
    SPK.state = "idle";
    SPK.msg = e.error === "no-speech" ? t("sp_noSpeech") : e.error === "not-allowed" || e.error === "service-not-allowed" ? t("sp_denied")
      : e.error === "network" ? t("sp_network") : e.error === "audio-capture" ? t("sp_noMic") : e.error === "aborted" ? "" : e.error;
    spDraw();
  };
  r.onend = () => {
    SPK.rec = null;
    if (!finalDone) { spCloseMic(); SPK.state = "idle"; SPK.msg = t("sp_noSpeech"); spDraw(); }
  };
  try { r.start(); } catch (e) { spCloseMic(); SPK.state = "idle"; SPK.msg = String(e.message || e); spDraw(); }
}
function spStop() {
  clearTimeout(SPK.autoStop);
  if (SPK.rec) { try { SPK.rec.stop(); } catch (e) {} return; }
  spCloseMic();
}

function spSay(slow) {
  const x = SPK.items[SPK.i];
  if (!x) return;
  if (!slow) return speak(x.zh);
  if (!("speechSynthesis" in window)) return toast(t("noVoice"));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(x.zh);
  u.lang = "zh-CN"; u.rate = .5;
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("zh"));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
  Progress.bump("listens");
}

app.addEventListener("click", e => {
  const b = e.target.closest("[data-sp-deck],[data-sp-listen],[data-sp-mic],[data-sp-self],[data-sp-mine],[data-sp-retry],[data-sp-next],[data-sp-skip],[data-sp-weak],[data-sp-round]");
  if (!b) return;
  if (b.dataset.spDeck) {
    spStop(); SPK.deck = b.dataset.spDeck;
    b.parentNode.querySelectorAll(".chip").forEach(c => { const on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
    spNewRound(); spDraw(); SFX.tap(); return;
  }
  if (b.dataset.spListen) return spSay(b.dataset.spListen === "slow");
  if (b.dataset.spMic !== undefined) return spStart();
  if (b.dataset.spSelf) return spGrade(+b.dataset.spSelf);
  if (b.dataset.spMine !== undefined) { if (SPK.myURL) new Audio(SPK.myURL).play(); return; }
  if (b.dataset.spRetry !== undefined) { spResetTry(); spDraw(); return; }
  if (b.dataset.spNext !== undefined || b.dataset.spSkip !== undefined) {
    spStop();
    if (b.dataset.spSkip !== undefined) SPK.results[SPK.i] = SPK.results[SPK.i] ?? 0;
    SPK.i++; spResetTry(); spDraw();
    if (SPK.i < SPK.items.length) setTimeout(() => spSay(false), 250);
    else SFX.gong();
    return;
  }
  if (b.dataset.spWeak !== undefined) { const weak = SPK.items.filter((_, i) => (SPK.results[i] ?? 0) < 75); spNewRound(weak); spDraw(); return; }
  if (b.dataset.spRound !== undefined) { spNewRound(); spDraw(); }
});

Hooks.leave.push(() => { spStop(); spCloseMic(); });
