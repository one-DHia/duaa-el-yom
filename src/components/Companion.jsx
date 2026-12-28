import React, {useState} from 'react';
import {BookOpen,Home,ScrollText,CalendarDays,Sunrise,Moon,Heart,Stars,Hand,CheckCircle2,BookMarked,Flame} from 'lucide-react';
import prophets from '../catalog/prophets_stories.json';
import names from '../catalog/asma_ul_husna.json';

const arabic = {daily:'الرئيسية',quran:'القرآن',explore:'الأذكار',favorites:'المفضلة',prophets:'قصص الأنبياء',tasbih:'المسبحة',names:'أسماء الله',calendar:'الهجري',tracker:'المتابعة'};
const shortcuts=[
 ['prophets',ScrollText,'Prophètes','Prophets'],['tasbih',Hand,'Tasbih','Tasbih'],
 ['names',Stars,'99 Noms','99 Names'],['calendar',CalendarDays,'Hégire','Hijri'],
 ['tracker',CheckCircle2,'Suivi','Tracker']
];
const tabs=[['daily',Home,'Accueil','Home'],['quran',BookOpen,'Coran','Quran'],
 ['explore',BookMarked,'Adhkar','Adhkar'],['favorites',Heart,'Favoris','Favorites']];
export function Navigation({activeTab,setActiveTab,lang,favoritesCount}){
 return <nav className="bottom-nav">{tabs.map(([id,Icon,fr,en])=>
 <button key={id} onClick={()=>setActiveTab(id)} className={'nav-item '+(activeTab===id?'active':'')}>
 <Icon size={20}/>{lang==='ar'?arabic[id]:lang==='fr'?fr:en}{id==='favorites'&&favoritesCount>0?' · '+favoritesCount:''}</button>)}</nav>
}
export function Welcome({go,lang,date,streak}){
 const en=lang==='en';
 return <section className="welcome">
 <div className="hero">
 <div className="dates"><button onClick={()=>go('calendar')}><CalendarDays size={14}/>{lang==='ar'?date.formattedAr:en?date.formattedEn:date.formattedFr}</button>
 <button onClick={()=>go('tracker')}><Flame size={14}/>{streak||0} {lang==='ar'?'يوم':en?'days':'j'}</button></div>
 <div className="bismillah" lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
 <div className="ornament">✦</div>
 <h1 className="hero-tagline">{lang==='ar'?'دعاء اليوم — لحظة للذكر والتلاوة':en?'Duaa El Yom — A moment for remembrance and reading':'Duaa El Yom — Un moment de rappel et de lecture'}</h1>
 <div className="actions"><button onClick={()=>go('quran')}><BookOpen size={18}/>{lang==='ar'?'اقرأ القرآن':en?'Read Quran':'Lire le Coran'}</button>
 <button onClick={()=>go('explore')}><BookMarked size={18}/>{lang==='ar'?'الأذكار':'Adhkar'}</button></div>
 </div>
 <div className="shortcuts">{shortcuts.map(([id,Icon,fr,english])=>
 <button key={id} onClick={()=>go(id)}><Icon size={20}/>{lang==='ar'?arabic[id]:en?english:fr}</button>)}</div>
 </section>
}
export function LibraryPage({tab,lang,date,go}){
 const en=lang==='en', suffix=lang==='ar'?'Ar':en?'En':'Fr';
 const key='duaa-tracker-'+new Date().toDateString();
 const [checks,setChecks]=useState(()=>JSON.parse(localStorage.getItem(key)||'[]'));
 const title=shortcuts.find(item=>item[0]===tab);
 if(!title)return null;
 return <section className="library"><button className="return" onClick={()=>go('daily')}>{lang==='ar'?'→ الرئيسية':en?'← Home':'← Accueil'}</button>
 <h2>{lang==='ar'?arabic[tab]:title[en?3:2]}</h2>
 {tab==='names'&&<div className="names">{names.map(n=><article key={n.number}><small>{n.number}</small><div dir="rtl">{n.arabic}</div>{lang!=='ar'&&<><b>{n.transliteration}</b><p>{en?n.english:n.french}</p></>}</article>)}</div>}
 {tab==='prophets'&&prophets.map(p=><details key={p.id}><summary>{p['name'+suffix]}{lang!=='ar'&&' · '+p.nameAr}</summary>
 {p.chapters.map((c,i)=><section key={i}><h3>{c['title'+suffix]}</h3><p>{c['body'+suffix]}</p><small>{lang==='ar'?c.refLabel.replace('Coran','القرآن'):c.refLabel}</small></section>)}</details>)}
 {tab==='calendar'&&<article><h3>{lang==='ar'?date.formattedAr:en?date.formattedEn:date.formattedFr}</h3>
 <p>{new Date().toLocaleDateString(lang,{dateStyle:'full'})}</p>{lang!=='ar'&&<p dir="rtl">{date.formattedAr}</p>}
 <p>{lang==='ar'?'الأيام البيض':en?'White days':'Jours blancs'} · 13, 14, 15</p></article>}
 {tab==='tracker'&&(lang==='ar'?['الفجر','الظهر','العصر','المغرب','العشاء','أذكار الصباح','أذكار المساء','القرآن']:['Fajr','Dhuhr','Asr','Maghrib','Isha','Adhkar Sabah','Adhkar Masaa',en?'Quran':'Coran']).map((name,i)=>
 <label key={i}><input type="checkbox" checked={checks.includes(i)} onChange={()=>{
 const next=checks.includes(i)?checks.filter(n=>n!==i):[...checks,i];
 localStorage.setItem(key,JSON.stringify(next));setChecks(next)
 }}/>{name}</label>)}
 </section>
}
export function Periods({go,lang}){
 return <div className="periods"><button onClick={()=>go('sabah')}><Sunrise/>{lang==='ar'?'أذكار الصباح':lang==='fr'?'Adhkar du matin':'Morning Adhkar'}</button><button onClick={()=>go('masaa')}><Moon/>{lang==='ar'?'أذكار المساء':lang==='fr'?'Adhkar du soir':'Evening Adhkar'}</button></div>
}
