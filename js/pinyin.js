/* Pinyin helpers: split pinyin into syllables with their tone (1-4, 5 = neutral),
   colour them by tone, match each Chinese character to its tone, and strip tones for typed answers. */
const PY = (() => {
  const MARKS = {
    ā: ["a", 1], á: ["a", 2], ǎ: ["a", 3], à: ["a", 4],
    ē: ["e", 1], é: ["e", 2], ě: ["e", 3], è: ["e", 4],
    ī: ["i", 1], í: ["i", 2], ǐ: ["i", 3], ì: ["i", 4],
    ō: ["o", 1], ó: ["o", 2], ǒ: ["o", 3], ò: ["o", 4],
    ū: ["u", 1], ú: ["u", 2], ǔ: ["u", 3], ù: ["u", 4],
    ǖ: ["ü", 1], ǘ: ["ü", 2], ǚ: ["ü", 3], ǜ: ["ü", 4]
  };
  const FINALS = "iang|iong|uang|ueng|ang|eng|ing|ong|ian|iao|uai|uan|üan|ai|ei|ao|ou|an|en|in|un|ün|ia|ie|iu|io|ua|uo|ue|üe|ui|er|a|o|e|i|u|ü|v";
  const SYL = new RegExp(`(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(${FINALS})(?![aeiouüv])(r(?![aeiouüv]))?`, "y");
  const SYL_N = new RegExp(`(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(${FINALS})(r(?![aeiouüv]))?`, "y");
  const CJK = /[\u3400-\u9fff]/;
  const escHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Pieces of { text, tone }: tone 1-5 for syllables, 0 for spaces and punctuation. */
  function syllables(pinyin) {
    const src = String(pinyin || "").normalize("NFC");
    const chars = [...src];
    let base = "";
    const tones = [];
    for (const ch of chars) {
      const low = ch.toLowerCase();
      const m = MARKS[low];
      base += m ? m[0] : (low.length === 1 ? low : ch);
      tones.push(m ? m[1] : 0);
    }
    const out = [];
    let i = 0;
    while (i < chars.length) {
      if (!/[a-zü]/.test(base[i])) {
        const last = out[out.length - 1];
        if (last && last.tone === 0) last.text += chars[i]; else out.push({ text: chars[i], tone: 0 });
        i++; continue;
      }
      SYL.lastIndex = i;
      let m = SYL.exec(base);
      if (!m) { SYL_N.lastIndex = i; m = SYL_N.exec(base); }
      const len = m ? m[0].length : 1;
      const tone = tones.slice(i, i + len).find(Boolean) || 5;
      out.push({ text: chars.slice(i, i + len).join(""), tone });
      i += len;
    }
    return out;
  }

  const tonesOf = py => syllables(py).filter(s => s.tone).map(s => s.tone);

  /* Lower case, no tone marks, no spaces: for comparing typed answers. */
  const toneless = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/ü/g, "u").replace(/v/g, "u").replace(/[^a-z]/g, "");

  /* Pinyin as HTML, each syllable in a span coloured by its tone (colours switch off in settings). */
  function html(py) {
    return `<span class="pinyin">${syllables(py).map(p => p.tone ? `<span class="t${p.tone}">${escHtml(p.text)}</span>` : escHtml(p.text)).join("")}</span>`;
  }

  /* [[char, tone, syllable], ...] when the characters and syllables line up, otherwise null. */
  function charTones(zh, py) {
    const chars = [...String(zh)].filter(c => CJK.test(c));
    const syl = syllables(py).filter(s => s.tone);
    return chars.length === syl.length ? chars.map((c, i) => [c, syl[i].tone, syl[i].text]) : null;
  }

  /* Pitch line of a tone, drawn on a five-level pitch chart. */
  const SHAPES = {
    1: "M8 12 H72",
    2: "M8 42 C30 40 50 26 72 8",
    3: "M8 18 C20 36 30 46 40 46 C54 46 64 30 72 12",
    4: "M8 8 C30 14 54 32 72 48",
    5: "M34 30 H46"
  };
  function contour(tone, w = 80, h = 54) {
    return `<svg class="contour t${tone}" viewBox="0 0 80 54" width="${w}" height="${h}" aria-hidden="true">
      ${[6, 16.5, 27, 37.5, 48].map(y => `<line x1="4" x2="76" y1="${y}" y2="${y}" class="c-grid"/>`).join("")}
      <path d="${SHAPES[tone]}" class="c-line"/></svg>`;
  }

  return { syllables, tonesOf, toneless, html, charTones, contour, CJK };
})();
