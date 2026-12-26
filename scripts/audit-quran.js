// node scripts/audit-quran.js <directory containing the five edition JSON files>
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {getSurahData} from '../src/services/quranService.js';
import {QURAN_SURAHS} from '../src/data/quranMetadata.js';
import assert from 'node:assert/strict';

const read = name => JSON.parse(readFileSync(process.argv[2]+'/'+name+'.json','utf8'));
const editions = {};
for (const name of ['quran-uthmani','fr.hamidullah','en.sahih','ar.muyassar']) {
  editions[name] = read(name).data.surahs;
  assert.equal(editions[name].length,114);
}
const warsh = read('warsh').quran;
assert.equal(warsh.length,6236);
const db = new DatabaseSync(new URL('../../assets/db/quran.db',import.meta.url),{readOnly:true});
assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok');
const surahs = db.prepare('select * from surahs order by number').all();
const rows = db.prepare('select * from ayahs order by id').all();
assert.equal(surahs.length,114);
assert.equal(QURAN_SURAHS.length,114);
assert.equal(rows.length,6236);
globalThis.fetch = async url => {
  const [,n,edition] = url.match(/surah\/(\d+)\/(.+)$/);
  return {ok:true,json:async()=>({data:editions[edition][n-1]})};
};
const plain = t=>t.replace(/[\p{M}\p{Cf}ـ]/gu,'').replaceAll('ٱ','ا').trim();
const formula='بسم الله الرحمن الرحيم';
const errors = {};
let i=0;
for (let n=1;n<=114;n++){
  const meta=QURAN_SURAHS[n-1], s=surahs[n-1];
  const header=n!==1 && n!==9;
  const check=(ok,key,v=0)=>{if(!ok)(errors[key]??=[]).push(n+':'+v)};
  check(s.number===n && meta.id===n && !!s.has_bismillah===header,'header');
  check(meta.numberOfAyahs===s.ayah_count,'metadata');
  const [ar,fr,en,tf]=Object.values(editions).map(list=>list[n-1]);
  for(const src of [ar,fr,en,tf])check(src.number===n && src.ayahs.length===s.ayah_count,'count');
  const web=await getSurahData(n,'fr'), english=await getSurahData(n,'en');
  check(web.ayahs.length===s.ayah_count && web.number===n,'web-count');
  check(s.name_ar===ar.name && s.start_page===ar.ayahs[0].page,'name/page');
  for(let j=0;j<s.ayah_count;j++,i++){
    const v=j+1, row=rows[i], w=warsh[i], a=ar.ayahs[j], b=web.ayahs[j];
    check([a,b,fr.ayahs[j],en.ayahs[j],tf.ayahs[j]].every(x=>x.numberInSurah===v && x.number===i+1),'source-id',v);
    check(row.id===i+1 && row.surah_number===n && row.ayah_number===v,'flutter-id',v);
    check(row.page===a.page && row.juz===a.juz && row.hizb_quarter===a.hizbQuarter,'pagination',v);
    let expected=a.text.trim();
    if(header && !j){
      const parts=expected.split(/\s+/);
      check(plain(parts.slice(0,4).join(' '))===formula,'source-opening',v);
      expected=parts.slice(4).join(' ');
    }
    check(!!expected && row.text_ar.trim()===expected,'flutter-ar',v);
    check(b.text.trim()===expected && english.ayahs[j].text.trim()===expected,'web-ar',v);
    check(w.chapter===n && w.verse===v && w.text.trim()===row.text_ar_warsh && !!row.text_ar_warsh,'warsh',v);
    for(const text of [row.text_ar,row.text_ar_warsh,b.text]){
      check(plain(text).includes(formula)===((n===1&&v===1)||(n===27&&v===30)),'basmala',v);
    }
    for(const [key,actual,ref] of [['fr',row.text_fr,fr],['en',row.text_en,en],['tafsir',row.tafsir_ar,tf],['web-fr',b.translation,fr],['web-en',english.ayahs[j].translation,en]]){
      check(actual?.trim() && actual.trim()===ref.ayahs[j].text.trim(),key,v);
    }
  }
}
assert.equal(i,6236);
for(const [key,ids] of Object.entries(errors))console.log(key,ids.length,ids.slice(0,12));
console.log('114 sourates,',i,'versets,',Object.keys(errors).length,'types d’écarts');
if(Object.keys(errors).length) process.exitCode=1;
db.close();
