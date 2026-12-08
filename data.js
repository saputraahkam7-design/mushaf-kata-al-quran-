const POS = {
  N: "Nomina",
  ADJ: "Adjektiva",
  PN: "Nama diri",
  PRON: "Pronomina",
  V: "Verba",
  P: "Preposisi",
  CONJ: "Konjungsi",
  REL: "Pronomina relatif",
  NEG: "Negasi"
};

// Format kata: ar|translit|arti|kelas|akar|bentuk dasar|tata bahasa ; kata dipisah "/"
const S = [
  {
    n: 1,
    name: "Al-Fātiḥah",
    ar: "ٱلْفَاتِحَة",
    arti: "Pembukaan",
    v: [
      [
        "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.",
        "بِسْمِ|bismi|dengan nama|N|س م و|ٱسْم|awalan bi- (preposisi) + nomina, genitif/ٱللَّهِ|allāhi|Allah|PN|أ ل ه|ٱللَّه|nama diri, genitif (muḍāf ilaih)/ٱلرَّحْمَٰنِ|ar-raḥmāni|Yang Maha Pengasih|ADJ|ر ح م|رَحْمَٰن|sifat, maskulin tunggal, genitif/ٱلرَّحِيمِ|ar-raḥīmi|Yang Maha Penyayang|ADJ|ر ح م|رَحِيم|sifat, maskulin tunggal, genitif"
      ],
      [
        "Segala puji bagi Allah, Tuhan seluruh alam,",
        "ٱلْحَمْدُ|al-ḥamdu|segala puji|N|ح م د|حَمْد|nomina (maṣdar), nominatif, subjek/لِلَّهِ|lillāhi|bagi Allah|PN|أ ل ه|ٱللَّه|awalan li- (preposisi) + nama diri, genitif/رَبِّ|rabbi|Tuhan|N|ر ب ب|رَبّ|nomina, genitif (muḍāf)/ٱلْعَٰلَمِينَ|al-ʿālamīna|seluruh alam|N|ع ل م|عَالَم|nomina jamak maskulin, genitif"
      ],
      [
        "Yang Maha Pengasih, Maha Penyayang,",
        "ٱلرَّحْمَٰنِ|ar-raḥmāni|Yang Maha Pengasih|ADJ|ر ح م|رَحْمَٰن|sifat, genitif/ٱلرَّحِيمِ|ar-raḥīmi|Yang Maha Penyayang|ADJ|ر ح م|رَحِيم|sifat, genitif"
      ],
      [
        "Pemilik hari pembalasan.",
        "مَٰلِكِ|māliki|Pemilik|N|م ل ك|مَالِك|partisip aktif, genitif (muḍāf)/يَوْمِ|yawmi|hari|N|ي و م|يَوْم|nomina, genitif (muḍāf)/ٱلدِّينِ|ad-dīni|pembalasan|N|د ي ن|دِين|nomina, genitif (muḍāf ilaih)"
      ],
      [
        "Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.",
        "إِيَّاكَ|iyyāka|hanya kepada-Mu|PRON|—|إِيَّا|pronomina akusatif, didahulukan (pembatasan)/نَعْبُدُ|naʿbudu|kami menyembah|V|ع ب د|عَبَدَ|verba imperfek, bentuk I, orang 1 jamak, indikatif/وَإِيَّاكَ|wa-iyyāka|dan hanya kepada-Mu|PRON|—|إِيَّا|konjungsi wa- + pronomina akusatif/نَسْتَعِينُ|nastaʿīnu|kami memohon pertolongan|V|ع و ن|ٱسْتَعَانَ|verba imperfek, bentuk X, orang 1 jamak, indikatif"
      ],
      [
        "Tunjukilah kami jalan yang lurus,",
        "ٱهْدِنَا|ihdinā|tunjukilah kami|V|ه د ي|هَدَىٰ|verba perintah, bentuk I + suffiks -nā (objek 1)/ٱلصِّرَٰطَ|aṣ-ṣirāṭa|jalan|N|ص ر ط|صِرَاط|nomina, akusatif (objek)/ٱلْمُسْتَقِيمَ|al-mustaqīma|yang lurus|ADJ|ق و م|مُسْتَقِيم|partisip aktif bentuk X, akusatif, sifat"
      ],
      [
        "(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.",
        "صِرَٰطَ|ṣirāṭa|jalan|N|ص ر ط|صِرَاط|nomina, akusatif (badal)/ٱلَّذِينَ|alladhīna|orang-orang yang|REL|—|ٱلَّذِي|pronomina relatif jamak maskulin, genitif/أَنْعَمْتَ|anʿamta|Engkau beri nikmat|V|ن ع م|أَنْعَمَ|verba perfek, bentuk IV, orang 2 maskulin tunggal/عَلَيْهِمْ|ʿalayhim|atas mereka|P|—|عَلَىٰ|preposisi + pronomina orang 3 jamak maskulin/غَيْرِ|ghayri|bukan|N|غ ي ر|غَيْر|nomina, genitif (badal)/ٱلْمَغْضُوبِ|al-maghḍūbi|yang dimurkai|N|غ ض ب|مَغْضُوب|partisip pasif, genitif/عَلَيْهِمْ|ʿalayhim|atas mereka|P|—|عَلَىٰ|preposisi + pronomina orang 3 jamak maskulin/وَلَا|wa-lā|dan bukan|NEG|—|لَا|konjungsi wa- + partikel negasi/ٱلضَّآلِّينَ|aḍ-ḍāllīna|mereka yang sesat|N|ض ل ل|ضَالّ|partisip aktif jamak maskulin, genitif"
      ]
    ]
  },
  {
    n: 112,
    name: "Al-Ikhlāṣ",
    ar: "ٱلْإِخْلَاص",
    arti: "Memurnikan Keesaan",
    v: [
      [
        "Katakanlah (Muhammad), “Dialah Allah, Yang Maha Esa.",
        "قُلْ|qul|katakanlah|V|ق و ل|قَالَ|verba perintah, bentuk I, orang 2 maskulin tunggal/هُوَ|huwa|Dia|PRON|—|هُوَ|pronomina orang 3 maskulin tunggal, nominatif/ٱللَّهُ|allāhu|Allah|PN|أ ل ه|ٱللَّه|nama diri, nominatif/أَحَدٌ|aḥadun|Yang Maha Esa|N|أ ح د|أَحَد|nomina, nominatif tak tentu (khabar)"
      ],
      [
        "Allah tempat meminta segala sesuatu.",
        "ٱللَّهُ|allāhu|Allah|PN|أ ل ه|ٱللَّه|nama diri, nominatif (mubtada’)/ٱلصَّمَدُ|aṣ-ṣamadu|tempat bergantung|N|ص م د|صَمَد|nomina, nominatif (khabar)"
      ],
      [
        "(Dia) tidak beranak dan tidak pula diperanakkan.",
        "لَمْ|lam|tidak|NEG|—|لَمْ|partikel negasi, menjuzimkan verba imperfek/يَلِدْ|yalid|Dia beranak|V|و ل د|وَلَدَ|verba imperfek, bentuk I, orang 3 maskulin tunggal, juzim/وَلَمْ|wa-lam|dan tidak|NEG|—|لَمْ|konjungsi wa- + partikel negasi/يُولَدْ|yūlad|diperanakkan|V|و ل د|وَلَدَ|verba imperfek pasif, orang 3 maskulin tunggal, juzim"
      ],
      [
        "Dan tidak ada sesuatu yang setara dengan Dia.",
        "وَلَمْ|wa-lam|dan tidak|NEG|—|لَمْ|konjungsi wa- + partikel negasi/يَكُن|yakun|ada|V|ك و ن|كَانَ|verba imperfek, bentuk I, orang 3 maskulin tunggal, juzim/لَّهُۥ|lahu|baginya|P|—|لِ|preposisi li- + pronomina orang 3 maskulin tunggal/كُفُوًا|kufuwan|yang setara|N|ك ف أ|كُفُو|nomina, akusatif tak tentu (khabar kāna)/أَحَدٌۢ|aḥadun|sesuatu pun|N|أ ح د|أَحَد|nomina, nominatif tak tentu (isim kāna)"
      ]
    ]
  }
];
