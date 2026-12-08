/*
 * MUSHAF KATA — PENCARIAN MORFOLOGI AL-QUR'AN
 * Data sumber: Quranic Arabic Corpus, morphology version 0.4
 * Copyright data: Kais Dukes (2011), GNU General Public License.
 * Data asli dimuat langsung dari quranic-corpus-morphology-0.4.txt.
 * Jangan mengubah file data sumber. Cantumkan atribusi dan tautan sumber.
 */
(function () {
  "use strict";

  const DATA_FILE = "./quranic-corpus-morphology-0.4.txt";
  const POS_LABEL = {
    N: "Nomina", ADJ: "Adjektiva", PN: "Nama diri", PRON: "Pronomina",
    V: "Verba", P: "Preposisi", CONJ: "Konjungsi", REL: "Pronomina relatif",
    DET: "Artikel definit", NEG: "Negasi", ACC: "Akusatif", INTG: "Interogatif",
    DEM: "Demonstrativa", RES: "Partikel pembatas", T: "Waktu"
  };

  const BUCKWALTER = {
    "'":"ء", "|":"آ", ">":"أ", "&":"ؤ", "<":"إ", "}":"ئ",
    "A":"ا", "b":"ب", "p":"ة", "t":"ت", "v":"ث", "j":"ج",
    "H":"ح", "x":"خ", "d":"د", "*":"ذ", "r":"ر", "z":"ز",
    "s":"س", "$":"ش", "S":"ص", "D":"ض", "T":"ط", "Z":"ظ",
    "E":"ع", "g":"غ", "f":"ف", "q":"ق", "k":"ك", "l":"ل",
    "m":"م", "n":"ن", "h":"ه", "w":"و", "Y":"ى", "y":"ي",
    "a":"َ", "u":"ُ", "i":"ِ", "F":"ً", "N":"ٌ", "K":"ٍ",
    "~":"ّ", "o":"ْ", "^":"ٓ", "#":"ٔ", "_":"ـ", "{":"ٱ"
  };

  function buckwalterToArabic(value) {
    return String(value || "").split("").map(ch => BUCKWALTER[ch] || ch).join("");
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function getFeature(features, key) {
    const match = features.match(new RegExp("(?:^|\\|)" + key + ":([^|]+)"));
    return match ? match[1] : "";
  }

  function parseCorpus(text) {
    const words = new Map();
    const lines = text.split(/\r?\n/);

    for (const line of lines) {
      if (!line || line[0] === "#" || line.startsWith("LOCATION\t")) continue;
      const cols = line.split("\t");
      if (cols.length < 4) continue;

      const loc = cols[0].match(/^\((\d+):(\d+):(\d+):(\d+)\)$/);
      if (!loc) continue;

      const surah = Number(loc[1]);
      const ayah = Number(loc[2]);
      const wordNo = Number(loc[3]);
      const segmentNo = Number(loc[4]);
      const key = `${surah}:${ayah}:${wordNo}`;
      const form = cols[1];
      const tag = cols[2];
      const features = cols.slice(3).join("\t");

      if (!words.has(key)) {
        words.set(key, {
          surah, ayah, wordNo, segments: [], form: [], root: "", lemma: "", pos: "", features: []
        });
      }

      const word = words.get(key);
      word.segments.push({ segmentNo, form, tag, features });
      word.form.push(form);
      word.features.push(features);

      const root = getFeature(features, "ROOT");
      const lemma = getFeature(features, "LEM");
      const pos = getFeature(features, "POS") || (tag !== "PREFIX" && tag !== "SUFFIX" ? tag : "");
      if (root) word.root = root;
      if (lemma) word.lemma = lemma;
      if (pos) word.pos = pos;
    }

    return Array.from(words.values()).map(word => {
      word.segments.sort((a, b) => a.segmentNo - b.segmentNo);
      word.formText = word.form.join("+");
      word.featuresText = word.features.join(" | ");
      return word;
    });
  }

  function buildPanel() {
    if (document.getElementById("morphology-full-panel")) return;

    const panel = document.createElement("section");
    panel.id = "morphology-full-panel";
    panel.style.cssText = "max-width:1100px;margin:25px auto;padding:20px;background:#fffdf8;border:1px solid #e5dccb;border-radius:12px;color:#33291f;";
    panel.innerHTML = `
      <h2 style="margin:0 0 8px;">Penelitian Akar Kata dan Morfologi Al-Qur'an</h2>
      <p style="margin:0 0 14px;line-height:1.7;">Cari akar kata (root), bentuk dasar (lemma), kelas kata, atau lokasi ayat dari seluruh 114 surah. Untuk pencarian akar, masukkan kode Latin Buckwalter, misalnya <b>rHm</b> untuk ر ح م.</p>
      <label for="morphology-search" style="display:block;font-weight:600;margin-bottom:6px;">Kata kunci pencarian</label>
      <input id="morphology-search" type="search" placeholder="Contoh: rHm, Hmd, verba, atau 2:255" style="box-sizing:border-box;width:100%;padding:12px;border:1px solid #cbbda9;border-radius:8px;font:inherit;">
      <p id="morphology-status" style="font-size:13px;color:#66594c;">Sedang memuat data morfologi...</p>
      <div id="morphology-results" aria-live="polite"></div>
      <p style="font-size:12px;color:#75695e;line-height:1.6;margin-top:18px;">Data anotasi: Quranic Arabic Corpus, morphology version 0.4, © 2011 Kais Dukes, GNU General Public License. Teks Al-Qur'an: Tanzil project. Sumber: <a href="https://corpus.quran.com" target="_blank" rel="noopener">corpus.quran.com</a> · <a href="https://tanzil.net" target="_blank" rel="noopener">tanzil.net</a>.</p>
    `;

    document.body.appendChild(panel);
    return panel;
  }

  function renderResults(items, query) {
    const results = document.getElementById("morphology-results");
    const status = document.getElementById("morphology-status");
    status.textContent = `${items.length.toLocaleString("id-ID")} kata ditemukan${query ? ` untuk “${query}”` : ""}.`;

    if (!items.length) {
      results.innerHTML = '<p style="padding:14px;background:#f7f1e7;border-radius:8px;">Belum ada hasil. Coba akar kata seperti <b>rHm</b>, <b>Hmd</b>, atau lokasi seperti <b>2:255</b>.</p>';
      return;
    }

    const shown = items.slice(0, 150);
    results.innerHTML = shown.map(word => {
      const pos = POS_LABEL[word.pos] || word.pos || "Tidak dicantumkan";
      const root = word.root ? buckwalterToArabic(word.root) : "—";
      const lemma = word.lemma ? buckwalterToArabic(word.lemma) : "—";
      return `
        <article style="display:flex;gap:14px;align-items:flex-start;padding:12px 4px;border-bottom:1px solid #e9e0d4;">
          <div style="min-width:76px;font-size:12px;color:#776858;">${word.surah}:${word.ayah}:${word.wordNo}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:20px;line-height:1.6;font-weight:600;direction:rtl;text-align:right;">${escapeHTML(buckwalterToArabic(word.formText))}</div>
            <div style="font-size:13px;color:#514538;margin-top:3px;">Kode: ${escapeHTML(word.formText)} · Kelas kata: ${escapeHTML(pos)}</div>
            <div style="font-size:13px;color:#514538;margin-top:3px;">Akar: <b dir="rtl">${escapeHTML(root)}</b> (${escapeHTML(word.root || "—")}) · Bentuk dasar: <b dir="rtl">${escapeHTML(lemma)}</b></div>
            <details style="margin-top:6px;font-size:12px;color:#65594d;">
              <summary style="cursor:pointer;">Lihat rincian anotasi</summary>
              <p style="overflow-wrap:anywhere;line-height:1.7;">${escapeHTML(word.featuresText)}</p>
              <p>Bagian kata: ${word.segments.map(s => `${escapeHTML(s.form)} [${escapeHTML(s.tag)}]`).join(" · ")}</p>
            </details>
          </div>
        </article>`;
    }).join("");

    if (items.length > shown.length) {
      results.insertAdjacentHTML("beforeend", `<p style="font-size:13px;color:#66594c;">Menampilkan ${shown.length} dari ${items.length.toLocaleString("id-ID")} hasil. Persempit pencarian untuk melihat hasil yang lebih spesifik.</p>`);
    }
  }

  async function start() {
    buildPanel();
    const input = document.getElementById("morphology-search");
    const status = document.getElementById("morphology-status");
    let allWords = [];

    try {
      const response = await fetch(DATA_FILE);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const sourceText = await response.text();
      allWords = parseCorpus(sourceText);
      status.textContent = `Data berhasil dimuat: ${allWords.length.toLocaleString("id-ID")} kelompok kata dari seluruh Al-Qur'an.`;
      renderResults([], "");
      status.textContent = `Data siap: ${allWords.length.toLocaleString("id-ID")} kelompok kata. Masukkan akar kata atau lokasi ayat.`;

      input.addEventListener("input", () => {
        const q = input.value.trim();
        if (!q) {
          renderResults([], "");
          status.textContent = `Data siap: ${allWords.length.toLocaleString("id-ID")} kelompok kata. Masukkan akar kata atau lokasi ayat.`;
          return;
        }

        const lower = q.toLowerCase();
        const arabicQuery = q.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
        const location = q.match(/^(\d+):(\d+)(?::(\d+))?$/);
        const matches = allWords.filter(word => {
          if (location) {
            return word.surah === Number(location[1]) && word.ayah === Number(location[2]) && (!location[3] || word.wordNo === Number(location[3]));
          }
          const rootArabic = buckwalterToArabic(word.root);
          const lemmaArabic = buckwalterToArabic(word.lemma);
          return (word.root && word.root.toLowerCase().includes(lower)) ||
            (word.lemma && word.lemma.toLowerCase().includes(lower)) ||
            word.formText.toLowerCase().includes(lower) ||
            (word.pos && word.pos.toLowerCase().includes(lower)) ||
            rootArabic.includes(arabicQuery) || lemmaArabic.includes(arabicQuery);
        });
        renderResults(matches, q);
      });
    } catch (error) {
      console.error("Mushaf Kata morphology:", error);
      status.textContent = "Data gagal dimuat. Pastikan file quranic-corpus-morphology-0.4.txt berada di folder yang sama dengan index.html dan nama file sama persis.";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
