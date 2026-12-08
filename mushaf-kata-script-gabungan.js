/* MUSHAF KATA — SATU SISTEM: 114 SURAH + ANALISIS MORFOLOGI */
(() => {
  "use strict";
  const CORPUS_FILE = "./quranic-corpus-morphology-0.4.txt";
  const API = "https://api.alquran.cloud/v1";
  const $ = id => document.getElementById(id);
  const POS = { N:"Nomina", ADJ:"Adjektiva", PN:"Nama diri", PRON:"Pronomina", V:"Verba", P:"Preposisi", CONJ:"Konjungsi", REL:"Pronomina relatif", NEG:"Negasi", DET:"Artikel definit", ACC:"Akusatif", INTG:"Interogatif", DEM:"Demonstrativa", RES:"Partikel pembatas", T:"Waktu", EXP:"Partikel pengecualian", LOC:"Keterangan tempat" };
 const BW = {"'":"ء","|":"آ",">":"أ","&":"ؤ","<":"إ","}":"ئ","A":"ا","`":"ٰ","b":"ب","p":"ة","t":"ت","v":"ث","j":"ج","H":"ح","x":"خ","d":"د","*":"ذ","r":"ر","z":"ز","s":"س","$":"ش","S":"ص","D":"ض","T":"ط","Z":"ظ","E":"ع","g":"غ","f":"ف","q":"ق","k":"ك","l":"ل","m":"م","n":"ن","h":"ه","w":"و","Y":"ى","y":"ي","a":"َ","u":"ُ","i":"ِ","F":"ً","N":"ٌ","K":"ٍ","~":"ّ","o":"ْ","^":"ٓ","#":"ٔ","_":"ـ","{":"ٱ"};
  const toAr = x => Array.from(String(x||"")).map(c=>BW[c]||c).join("");
  const esc = x => String(x ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const strip = x => String(x||"").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[أإآٱ]/g,"ا");
 
const LATIN = {
  "'":"ʾ", "|":"ā", ">":"ʾ", "&":"ʾ", "<":"ʾ", "}":"ʾ",
  "A":"ā", "`":"ā",
  "b":"b", "p":"h", "t":"t", "v":"ṡ",
  "j":"j", "H":"ḥ", "x":"kh", "d":"d",
  "*":"ż", "r":"r", "z":"z", "s":"s",
  "$":"sy", "S":"ṣ", "D":"ḍ", "T":"ṭ",
  "Z":"ẓ", "E":"ʿ", "g":"gh", "f":"f",
  "q":"q", "k":"k", "l":"l", "m":"m",
  "n":"n", "h":"h", "w":"w", "Y":"ā",
  "y":"y", "a":"a", "u":"u", "i":"i",
  "F":"an", "N":"un", "K":"in",
  "~":"", "o":"", "^":"", "#":""
};
function toLatin(text) {
  let s = String(text || "");

  // Bentuk khusus nama Allah
  s = s.replace(/^(?:\{ll~ah|ll~ah)/i, "Allāh");
  
  // Artikel alif-lam pada huruf syamsiah
  s = s.replace(/\{l([tdv*rzs\$SDTZln])~?/g, (_, c) => {
    const huruf = LATIN[c] || c;
    return "a" + huruf + "-" + huruf;
  });

  // Artikel alif-lam pada huruf qamariah
  s = s.replace(/\{l/g, "al-");

  // Konversi Buckwalter menjadi Latin
  let result = Array.from(s)
    .map(c => LATIN[c] ?? c)
    .join("");

  // Perbaikan vokal panjang
  result = result.replace(/iy/g, "ī");

  // Kapitalisasi nama Allah setelah konversi
  result = result.replace(/^allāh/i, "Allāh");

  return result.replace(/aā/g, "ā");
}
  let corpus=[], bySurah=new Map(), surahs=[], current=1, selected=null, allIndex=[];
  function feature(text,key){const m=text.match(new RegExp("(?:^|\\|)"+key+":([^|]+)"));return m?m[1]:"";}
  function parseCorpus(text){
    const map=new Map();
    for(const line of text.split(/\r?\n/)){
      if(!line||line[0]==="#"||line.startsWith("LOCATION\t"))continue;
      const c=line.split("\t"); if(c.length<4)continue;
      const m=c[0].match(/^\((\d+):(\d+):(\d+):(\d+)\)$/); if(!m)continue;
      const [surah,ayah,wordNo,segmentNo]=m.slice(1).map(Number), key=`${surah}:${ayah}:${wordNo}`;
      if(!map.has(key))map.set(key,{surah,ayah,wordNo,segments:[],root:"",lemma:"",pos:"",features:[]});
      const w=map.get(key), form=c[1], tag=c[2], f=c.slice(3).join("\t");
      w.segments.push({segmentNo,form,tag,features:f});w.features.push(f);
      const root=feature(f,"ROOT"), lemma=feature(f,"LEM"), pos=feature(f,"POS");
      if(root)w.root=root;if(lemma)w.lemma=lemma;
      if(pos && tag==="STEM")w.pos=pos; else if(!w.pos && tag!=="PREFIX" && tag!=="SUFFIX")w.pos=tag;
    }
    return [...map.values()].map(w=>{w.segments.sort((a,b)=>a.segmentNo-b.segmentNo);w.formText=w.segments.map(s=>s.form).join("");w.ar=toAr(w.formText);w.featuresText=w.features.join(" | ");return w;});
  }
  async function fetchJSON(url){const r=await fetch(url);if(!r.ok)throw new Error(`HTTP ${r.status} saat memuat ${url}`);return r.json();}
  function setup(){
    const header=document.querySelector("header");
    const bar=document.querySelector(".bar");
    if(!$('surah-select')){
      const wrap=document.createElement("div");wrap.className="surah-picker";wrap.innerHTML='<label for="surah-select">Pilih surah</label><select id="surah-select"><option>Memuat 114 surah...</option></select>';
      bar.prepend(wrap);
    }
    const opts=document.createElement("div");opts.className="opts";opts.innerHTML='<label><input type="checkbox" id="oT" checked> Transliterasi</label><label><input type="checkbox" id="oM" checked> Arti ayat</label><label><input type="checkbox" id="oC" checked> Warna kelas kata</label>';
    if(!document.getElementById("oT"))bar.append(opts);
    const tabs=$('tabs'); if(tabs) tabs.hidden=true;
    const q=$('q'); if(q)q.placeholder="Cari surah, akar kata (rHm), kata Arab, atau lokasi (2:255)...";
    const view=$('view'); if(view)view.innerHTML='<p class="empty">Sedang memuat data Al-Qur’an dan analisis kata...</p>';
    const aside=$('det');if(aside)aside.innerHTML='<p class="empty">Pilih satu kata untuk melihat akar kata, bentuk dasar, dan tata bahasanya.</p>';
  }
  function buildIndex(){bySurah.clear();for(const w of corpus){if(!bySurah.has(w.surah))bySurah.set(w.surah,[]);bySurah.get(w.surah).push(w);}for(const a of bySurah.values())a.sort((x,y)=>x.ayah-y.ayah||x.wordNo-y.wordNo);allIndex=corpus;}
  function renderPicker(){const s = $('surah-select');s.innerHTML = surahs.map(x =>`<option value="${x.number}" ${x.number===current?'selected':''}>${x.number}. ${esc(x.name)}</option>`).join("");}
  function renderWord(w){const key=`${w.surah}:${w.ayah}:${w.wordNo}`,active=selected===key;const pos=w.pos||"";return `<button class="w ${active?'hit':''}" data-word="${key}" style="--c:var(--${esc(pos)})" aria-pressed="${active}"><span class="a" lang="ar">${esc(w.ar)}</span><span class="t" dir="ltr">${esc(toLatin(w.formText))}</span><span class="m">${esc(POS[pos]||pos||'')}</span></button>`;}
  async function showSurah(number){current=Number(number);selected=null;const view=$('view'),det=$('det');view.innerHTML='<p class="empty">Sedang memuat surah...</p>';det.innerHTML='<p class="empty">Pilih satu kata untuk melihat analisisnya.</p>';
    try{const [arab,indo]=await Promise.all([fetchJSON(`${API}/surah/${current}/quran-uthmani`),fetchJSON(`${API}/surah/${current}/id.indonesian`)]);const meta=surahs.find(s=>s.number===current);const words=bySurah.get(current)||[];const ayahMap=new Map();for(const w of words){if(!ayahMap.has(w.ayah))ayahMap.set(w.ayah,[]);ayahMap.get(w.ayah).push(w);}
      view.innerHTML=`<div class="legend">${Object.entries(POS).filter(([k])=>[...new Set(words.map(w=>w.pos))].includes(k)).map(([k,v])=>`<span><i style="--c:var(--${k})"></i>${v}</span>`).join('')}</div><div class="sname"><div><b>${current}. ${esc(meta?.englishName||'')}</b><br><span>${esc(meta?.englishNameTranslation||'')} · ${arab.data.numberOfAyahs} ayat</span></div><span class="ar" lang="ar">${esc(meta?.name||'')}</span></div>`+
      arab.data.ayahs.map((a,i)=>{const list=ayahMap.get(a.numberInSurah)||[];const trans=indo.data.ayahs[i]?.text||'';return `<article class="ayah" id="ayah-${a.numberInSurah}"><div class="no">${a.numberInSurah}</div><div class="words" dir="rtl">${list.map(renderWord).join('')}</div><p class="tr">${esc(trans)}</p></article>`;}).join('');
      renderPicker();
    }catch(e){console.error(e);view.innerHTML='<p class="empty">Surah gagal dimuat. Periksa koneksi internet lalu coba lagi.</p>';}
  }
  function showDetail(key){selected=key;const [s,a,n]=key.split(':').map(Number);const w=allIndex.find(x=>x.surah===s&&x.ayah===a&&x.wordNo===n);if(!w)return;const pos=POS[w.pos]||w.pos||'Tidak dicantumkan';const root=w.root?toAr(w.root):'—',lemma=w.lemma?toAr(w.lemma):'—';const same=w.root?allIndex.filter(x=>x.root===w.root):w.lemma?allIndex.filter(x=>x.lemma===w.lemma):[];
    $('det').innerHTML=`<div class="big" lang="ar">${esc(w.ar)}</div><dl><dt>Lokasi</dt><dd>${s}:${a}:${n}</dd><dt>Kelas kata</dt><dd><span class="badge" style="--c:var(--${esc(w.pos)})">${esc(pos)}</span></dd><dt>Akar kata</dt><dd class="ar" lang="ar">${esc(root)}</dd><dt>Kode akar</dt><dd>${esc(w.root||'—')}</dd><dt>Bentuk dasar</dt><dd class="ar" lang="ar">${esc(lemma)}</dd></dl><div class="occ"><h2>${same.length.toLocaleString('id-ID')} kemunculan dengan akar/bentuk dasar sama</h2>${same.slice(0,80).map(x=>`<button class="occ-item" data-goto="${x.surah}:${x.ayah}:${x.wordNo}"><span class="ar" lang="ar">${esc(x.ar)}</span><small>${x.surah}:${x.ayah}:${x.wordNo}</small></button>`).join('')}${same.length>80?'<p>Menampilkan 80 hasil pertama.</p>':''}</div><details class="features"><summary>Lihat rincian anotasi</summary><p>${esc(w.featuresText)}</p><p>Bagian kata: ${w.segments.map(x=>`${esc(toAr(x.form))} [${esc(x.tag)}]`).join(' · ')}</p></details>`;
    document.querySelectorAll('.w.hit').forEach(x=>x.classList.remove('hit'));const btn=document.querySelector(`[data-word="${key}"]`);if(btn)btn.classList.add('hit');
  }
  function search(q){const text=q.trim();if(!text){showSurah(current);return;}const loc=text.match(/^(\d+):(\d+)(?::(\d+))?$/);if(loc){const [s,a,n]=loc.slice(1).map(Number);showSurah(s).then(()=>{if(n)showDetail(`${s}:${a}:${n}`);else{const first=allIndex.find(w=>w.surah===s&&w.ayah===a);if(first)showDetail(`${s}:${a}:${first.wordNo}`);}});return;}
    const foundSurah=surahs.find(s=>String(s.number)===text||s.englishName.toLowerCase().includes(text.toLowerCase())||s.name.includes(text));if(foundSurah){showSurah(foundSurah.number);return;}
    const qArabic=strip(text),qLower=text.toLowerCase();const matches=allIndex.filter(w=>w.root.toLowerCase().includes(qLower)||w.lemma.toLowerCase().includes(qLower)||w.formText.toLowerCase().includes(qLower)||toAr(w.root).includes(qArabic)||toAr(w.lemma).includes(qArabic)||w.ar.includes(qArabic)||((POS[w.pos]||'').toLowerCase().includes(qLower))).slice(0,200);
    $('view').innerHTML=`<div class="sname"><b>${matches.length} hasil pencarian</b><span>${esc(text)}</span></div>`+(matches.length?matches.map(w=>`<button class="res" data-goto="${w.surah}:${w.ayah}:${w.wordNo}"><span class="ar" lang="ar">${esc(w.ar)}</span><span>${esc(POS[w.pos]||w.pos)} · akar ${esc(toAr(w.root)||'—')}<br><small>Surah ${w.surah}, ayat ${w.ayah}, kata ${w.wordNo}</small></span></button>`).join(''):'<p class="empty">Tidak ada hasil. Coba akar seperti rHm atau lokasi 2:255.</p>');
  }
  document.addEventListener('click',e=>{const w=e.target.closest('[data-word]');if(w){showDetail(w.dataset.word);return;}const go=e.target.closest('[data-goto]');if(go){const [s,a,n]=go.dataset.goto.split(':').map(Number);showSurah(s).then(()=>{showDetail(`${s}:${a}:${n}`);const el=document.getElementById(`ayah-${a}`);if(el)el.scrollIntoView({behavior:'smooth',block:'center'});});}});
  document.addEventListener('change',e=>{if(e.target.id==='surah-select')showSurah(e.target.value);if(e.target.id==='oT')document.body.classList.toggle('no-t',!e.target.checked);if(e.target.id==='oM')document.body.classList.toggle('no-m',!e.target.checked);if(e.target.id==='oC')document.body.classList.toggle('no-color',!e.target.checked);});
  $('q')?.addEventListener('input',e=>{clearTimeout(window.__mushafSearchTimer);window.__mushafSearchTimer=setTimeout(()=>search(e.target.value),180);});
  async function start(){setup();try{const [raw,list]=await Promise.all([fetch(CORPUS_FILE).then(r=>{if(!r.ok)throw new Error(`File morfologi HTTP ${r.status}`);return r.text();}),fetchJSON(`${API}/surah`)]);corpus=parseCorpus(raw);surahs=list.data;buildIndex();renderPicker();await showSurah(1);}catch(e){console.error(e);$('view').innerHTML=`<p class="empty">Data belum berhasil dimuat: ${esc(e.message)}. Pastikan file data morfologi berada satu folder dengan index.html.</p>`;}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
