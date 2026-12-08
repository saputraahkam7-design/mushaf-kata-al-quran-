// Bangun indeks kata dari data S
const F = [];
S.forEach((s, si) =>
  s.v.forEach((v, vi) => {
    v.words = v[1].split("/").map((x, wi) => {
      const p = x.split("|");
      const o = {
        si,
        vi,
        wi,
        ar: p[0],
        tl: p[1],
        m: p[2],
        pos: p[3],
        root: p[4],
        lem: p[5],
        g: p[6]
      };
      F.push(o);
      return o;
    });
  })
);

const $ = id => document.getElementById(id);

const norm = s =>
  s
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/\s+/g, "");

const latin = s =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʿʾ’'\-]/g, "")
    .toLowerCase();

let cur = 0;
let sel = null;

function tabs() {
  $("tabs").innerHTML = S.map(
    (s, i) => `<button class="tab" data-s="${i}" aria-pressed="${i === cur}">${s.n}. ${s.name}</button>`
  ).join("");
}

function legend() {
  return `<div class="legend">${Object.keys(POS)
    .map(k => `<span><i style="--c:var(--${k})"></i>${POS[k]}</span>`)
    .join("")}</div>`;
}

function wordBtn(w) {
  const on = sel && sel.si === w.si && sel.vi === w.vi && sel.wi === w.wi;
  return `<button class="w" style="--c:var(--${w.pos})" aria-pressed="${on}" data-k="${w.si}.${w.vi}.${w.wi}">
    <span class="a" lang="ar">${w.ar}</span>
    <span class="t">${w.tl}</span>
    <span class="m">${w.m}</span>
  </button>`;
}

function surah() {
  const s = S[cur];
  $("view").innerHTML =
    legend() +
    `<div class="sname">
      <div><b>${s.n}. ${s.name}</b><br><span>${s.arti} · ${s.v.length} ayat</span></div>
      <span class="ar" lang="ar">${s.ar}</span>
    </div>` +
    s.v
      .map(
        (v, i) =>
          `<article class="ayah" id="v${i}">
            <div class="no">${i + 1}</div>
            <div class="words" dir="rtl">${v.words.map(wordBtn).join("")}</div>
            <p class="tr">${v[0]}</p>
          </article>`
      )
      .join("");
}

function detail() {
  if (!sel) {
    $("det").innerHTML = '<p class="empty">Pilih satu kata untuk melihat analisisnya.</p>';
    return;
  }
  const w = S[sel.si].v[sel.vi].words[sel.wi];
  const same = w.root !== "—" ? F.filter(x => x.root === w.root) : F.filter(x => x.lem === w.lem);
  const key = w.root !== "—" ? "akar" : "bentuk dasar";

  $("det").innerHTML = `
    <div class="big" lang="ar">${w.ar}</div>
    <dl>
      <dt>Transliterasi</dt><dd>${w.tl}</dd>
      <dt>Arti</dt><dd>${w.m}</dd>
      <dt>Kelas kata</dt><dd><span class="badge" style="--c:var(--${w.pos})">${POS[w.pos]}</span></dd>
      <dt>Akar</dt><dd class="ar" lang="ar">${w.root}</dd>
      <dt>Bentuk dasar</dt><dd class="ar" lang="ar">${w.lem}</dd>
      <dt>Tata bahasa</dt><dd>${w.g}</dd>
      <dt>Lokasi</dt><dd>${S[w.si].n}:${w.vi + 1}:${w.wi + 1}</dd>
    </dl>
    <div class="occ">
      <h2>${same.length} kata dengan ${key} yang sama</h2>
      ${same
        .map(
          x =>
            `<button data-k="${x.si}.${x.vi}.${x.wi}">
              <span class="ar" lang="ar">${x.ar}</span>
              <span>${x.m}<br><small>${S[x.si].n}:${x.vi + 1}:${x.wi + 1}</small></span>
            </button>`
        )
        .join("")}
    </div>`;
}

function pick(k, scroll) {
  const [a, b, c] = k.split(".").map(Number);
  sel = { si: a, vi: b, wi: c };
  if (cur !== a) {
    cur = a;
    tabs();
  }
  $("q").value = "";
  surah();
  detail();
  if (scroll) {
    $("v" + b).scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"
    });
  }
}


function search(q) {
  const teks = q.trim();

  if (!teks) {
    surah();
    detail();
    return;
  }

  // Normalisasi nama surah untuk pencarian
  const cariLatin = latin(teks).replace(/[^a-z0-9]/g, "");
  const cariArab = norm(teks);

  // Cari berdasarkan nama, nama Arab, atau nomor surah
  const indexSurah = S.findIndex(s => {
    const namaLatin = latin(s.name).replace(/[^a-z0-9]/g, "");
    const namaArab = norm(s.ar);

    return (
      (cariLatin.length >= 3 && namaLatin.includes(cariLatin)) ||
      (cariArab.length >= 2 && namaArab.includes(cariArab)) ||
      String(s.n) === teks
    );
  });

  // Jika surah ditemukan, tampilkan surah tersebut
  if (indexSurah !== -1) {
    cur = indexSurah;
    sel = null;

    tabs();
    surah();
    detail();
    return;
  }

  // Jika bukan nama surah, lanjutkan pencarian kata
  const n = norm(teks);
  const l = latin(teks);

  const r = F.filter(
    w =>
      (n &&
        /[\u0600-\u06FF]/.test(teks) &&
        (norm(w.root) === n ||
          (norm(w.root).includes(n) && n.length >= 2) ||
          norm(w.ar).includes(n) ||
          norm(w.lem).includes(n))) ||
      (!/[\u0600-\u06FF]/.test(teks) &&
        (latin(w.tl).includes(l) ||
          w.m.toLowerCase().includes(teks.toLowerCase())))
  );

  $("view").innerHTML =
    `<p><b>${r.length}</b> kata ditemukan untuk “${teks.replace(/</g, "&lt;")}”</p>` +
    (r.length
      ? r.map(w =>
          `<button class="res" data-k="${w.si}.${w.vi}.${w.wi}">
            <span class="ar" lang="ar">${w.ar}</span>
            <span>${w.m} <small>(${POS[w.pos]})</small><br>
            <small>${w.tl} · akar ${w.root} · ${S[w.si].name} ${w.vi + 1}</small></span>
          </button>`
        ).join("")
      : '<p class="empty">Tidak ada hasil. Coba nama surah, akar kata Arab, transliterasi, atau arti kata.</p>');
}

  const r = F.filter(
    w =>
      (n &&
        /[\u0600-\u06FF]/.test(q) &&
        (norm(w.root) === n ||
          (norm(w.root).includes(n) && n.length >= 2) ||
          norm(w.ar).includes(n) ||
          norm(w.lem).includes(n))) ||
      (!/[\u0600-\u06FF]/.test(q) &&
        (latin(w.tl).includes(l) || w.m.toLowerCase().includes(q.trim().toLowerCase())))
  );

  $("view").innerHTML =
    `<p><b>${r.length}</b> kata ditemukan untuk “${q.replace(/</g, "&lt;")}”</p>` +
    (r.length
      ? r
          .map(
            w =>
              `<button class="res" data-k="${w.si}.${w.vi}.${w.wi}">
                <span class="ar" lang="ar">${w.ar}</span>
                <span>${w.m} <small>(${POS[w.pos]})</small><br><small>${w.tl} · akar ${w.root} · ${S[w.si].name} ${w.vi + 1}</small></span>
              </button>`
          )
          .join("")
      : '<p class="empty">Tidak ada hasil. Coba akar kata seperti ر ح م, atau arti seperti “jalan”.</p>');
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-s],[data-k]");
  if (!t) return;
  if (t.dataset.s !== undefined) {
    cur = +t.dataset.s;
    sel = null;
    $("q").value = "";
    tabs();
    surah();
    detail();
  } else {
    pick(t.dataset.k, !t.classList.contains("w"));
  }
});

$("q").addEventListener("input", e => search(e.target.value));
$("oT").onchange = e => document.body.classList.toggle("no-t", !e.target.checked);
$("oM").onchange = e => document.body.classList.toggle("no-m", !e.target.checked);
$("oC").onchange = e => document.body.classList.toggle("color", e.target.checked);

tabs();
surah();
