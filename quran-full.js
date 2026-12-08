
/* DATA AL-QURAN LENGKAP - MUSHAF KATA */

const QuranFull = {
  api: "https://api.alquran.cloud/v1",

  async getSurahList() {
    const response = await fetch(`${this.api}/surah`);

    if (!response.ok) {
      throw new Error("Gagal mengambil daftar surah.");
    }

    const result = await response.json();
    return result.data;
  },

  async getSurah(number) {
    const response = await fetch(
      `${this.api}/surah/${number}/editions/quran-uthmani,id.indonesian`
    );

    if (!response.ok) {
      throw new Error("Gagal mengambil ayat surah.");
    }

    const result = await response.json();

    return {
      arabic: result.data[0],
      translation: result.data[1]
    };
  }
};

// Buat tampilan Al-Qur'an lengkap secara terpisah
(async function () {
  const panel = document.createElement("section");
  panel.id = "quran-full-panel";

  panel.style.cssText =
    "max-width:1100px;margin:25px auto;padding:20px;background:#fffdf8;border:1px solid #e5dccb;border-radius:12px;";

  panel.innerHTML = `
    <h2>Perpustakaan Al-Qur'an Lengkap</h2>
    <p>Jelajahi 114 surah dan baca ayat beserta terjemahan Indonesia.</p>

    <select id="full-surah-select"
      style="padding:12px;width:100%;max-width:400px;margin-bottom:15px;">
      <option>Memuat daftar surah...</option>
    </select>

    <div id="full-surah-content">
      Memuat data Al-Qur'an...
    </div>

    <p style="font-size:12px;color:#777;margin-top:20px;">
      Sumber data teks: AlQuran Cloud API.
    </p>
  `;

  const main = document.querySelector("main");

  if (main) {
    main.parentNode.insertBefore(panel, main);
  } else {
    document.body.appendChild(panel);
  }

  const select = panel.querySelector("#full-surah-select");
  const content = panel.querySelector("#full-surah-content");

  function aman(teks) {
    return String(teks).replace(/[&<>"']/g, karakter => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[karakter]);
  }

  async function tampilkanSurah(number) {
    content.innerHTML = "Sedang memuat ayat...";

    try {
      const data = await QuranFull.getSurah(number);
      const arabic = data.arabic;
      const translation = data.translation;

      content.innerHTML = `
        <h3>${arabic.number}. ${aman(arabic.englishName)}</h3>
        <p>${aman(arabic.englishNameTranslation)}
          · ${arabic.numberOfAyahs} ayat
        </p>
        <h2 dir="rtl" style="font-family:serif;text-align:center;">
          ${aman(arabic.name)}
        </h2>
        ${arabic.ayahs.map((ayah, index) => `
          <article style="padding:15px 0;border-bottom:1px solid #eee;">
            <p dir="rtl" lang="ar"
              style="font-size:27px;line-height:2.1;text-align:right;">
              ${aman(ayah.text)}
            </p>
            <p style="line-height:1.8;">
              ${aman(translation.ayahs[index].text)}
            </p>
            <small>Ayat ${ayah.numberInSurah}</small>
          </article>
        `).join("")}
      `;
    } catch (error) {
      content.textContent =
        "Data belum berhasil dimuat. Periksa koneksi internet lalu coba lagi.";
      console.error(error);
    }
  }

  try {
    const surahList = await QuranFull.getSurahList();

    select.innerHTML = surahList.map(s => `
      <option value="${s.number}">
        ${s.number}. ${aman(s.englishName)}
        (${aman(s.name)})
      </option>
    `).join("");

    select.addEventListener("change", () => {
      tampilkanSurah(select.value);
    });

    await tampilkanSurah(1);

  } catch (error) {
    select.innerHTML = "<option>Gagal memuat daftar surah</option>";
    content.textContent =
      "Tidak dapat terhubung ke sumber data Al-Qur'an. Silakan coba kembali.";
    console.error(error);
  }
})();
