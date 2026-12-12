import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, BatteryCharging, Check, Clock3, Lock} from 'lucide-react';
import type {CharacterId, LockedApp, OutfitId, UserProfile, WorldId} from '../types/app';
import {MascotCompanion} from './MascotCompanion';

type Props = {
  initialProfile: UserProfile;
  initialCharacterId: CharacterId;
  initialWorldId: WorldId;
  initialOutfitId: OutfitId;
  initialApps: LockedApp[];
  onComplete: (p: UserProfile, c: CharacterId, w: WorldId, o: OutfitId, apps: string[]) => void;
  onQuickStart: () => void;
};
const goals = [
  ['focus','Dersime veya işime odaklanmak','Bölünmeden küçük bir işi bitirmek.'],
  ['calm','Akşamları ekrandan uzaklaşmak','Yatmadan önce kendime zaman ayırmak.'],
  ['hobbies','Kendime daha fazla zaman açmak','Okumak, yürümek veya hobime dönmek.'],
];
const times = [
  ['morning','Güne başlarken','İlk iş telefona uzandığımda.'],
  ['day','İş veya ders arasında','Kısa molam uzadığında.'],
  ['evening','Akşam ve yatmadan önce','Bir video daha dediğimde.'],
  ['varies','Belli bir saati yok','Günlük planla başlamak istiyorum.'],
];
const headings = [
  ['Zamanın sende kalsın.', 'Küçük bir odak göreviyle başla, kazandığın süreyle molanı planla.'],
  ['Neye daha çok zaman ayırmak istiyorsun?', 'Cevabına göre bugün için bir başlangıç görevi seçelim.'],
  ['Telefon en çok ne zaman dikkatini dağıtıyor?', 'Planın sonunda buna uygun kısa bir öneri göreceksin.'],
  ['Molalara günde ne kadar ayıralım?', 'Bu süre OdakKasa içindeki mola üst sınırı. Sonradan değiştirebilirsin.'],
  ['Hangi uygulamaları plana alalım?', 'İstersen hiçbirini seçme. Bunları daha sonra Kurallar’dan ekleyebilirsin.'],
];
const tips: Record<string,string> = {morning:'Sabah bildirimlere bakmadan önce ilk görevini dene.',day:'Moladan önce tek bir işe odaklanmayı dene.',evening:'Son molanı yatmadan önce bitirmeyi dene.',varies:'İlk molanı açmadan önce kısa bir görevle başla.'};

export function OnboardingFlow({initialProfile:p,initialCharacterId:c,initialWorldId:w,initialOutfitId:o,initialApps,onComplete,onQuickStart}:Props) {
  const [step,S] = useState(0);
  const [goal,G] = useState(goals.find(([id])=>p.goals.includes(id))?.[0]??'');
  const [time,T] = useState(times.find(([id])=>p.hardestTime===id)?.[0]??'');
  const [limit,L] = useState(p.dailyLimitMin);
  const [apps,A] = useState(()=>initialApps.filter(a=>a.locked).map(a=>a.id));
  const ref=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(step>0)ref.current?.focus()},[step]);
  const disabled=(step===1&&!goal)||(step===2&&!time);
  function next() {
    if(disabled)return;
    if(step<4){S(step+1);return}
    onComplete({...p,name:p.name||'Dostum',goals:goal?[goal]:[],hardestTime:time,dailyLimitMin:limit,onboardingCompleted:true},c,w,o,apps);
  }
  function option(label:string,active:boolean,choose:()=>void,hint?:string) {
    return <button key={label} type="button" aria-pressed={active} onClick={choose}
      className={`min-h-14 w-full rounded-2xl border px-4 py-2.5 text-left outline-offset-2 focus-visible:outline focus-visible:outline-violet-700 ${active?'border-violet-600 bg-violet-50':'border-slate-200 bg-white hover:border-violet-400'}`}>
      <span className="flex items-center justify-between gap-2 text-sm font-bold"><span className="min-w-0 break-words">{label}</span>{active&&<Check size={16} className="shrink-0 text-violet-700"/>}</span>
      {hint&&<span className="mt-1 block text-xs text-slate-600">{hint}</span>}
    </button>;
  }
  return <main className="min-h-dvh bg-[#F4F0FF] px-4 py-5 text-[#21183B] sm:grid sm:place-items-center">
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-violet-100 bg-white shadow-xl shadow-violet-950/10 md:grid-cols-[.8fr_1fr]">
      <aside className="bg-[#21183B] p-5 text-white md:p-8">
        <div className="flex items-center gap-2 text-xl font-extrabold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#D5F5AA] text-[#21183B]"><Lock size={19}/></span> OdakKasa</div>
        <div className="mt-3 flex items-center gap-4 md:mt-14 md:flex-col md:items-start">
          <MascotCompanion characterId={c} outfit={o} size={68} animate={false}/>
          <div><p className="text-xs font-bold uppercase tracking-widest text-[#D5F5AA]">Kendi ritmini kur</p><p className="mt-1 text-sm text-violet-100">Odaklan. Pilini doldur. Mola ver.</p></div>
        </div>
      </aside>
      <section className="p-5 sm:p-8">
        <div className="mb-4 flex items-center justify-between text-xs font-bold text-violet-800">
          {step>0?<button type="button" className="inline-flex min-h-10 items-center gap-1" onClick={()=>S(step-1)}><ArrowLeft size={16}/> Geri</button>:<span>HESAPSIZ BAŞLA</span>}
          <span aria-live="polite">{step===0?'Yaklaşık 1 dakika':`Adım ${step} / 4`}</span>
        </div>
        {step>0&&<div className="mb-5 grid grid-cols-4 gap-1.5" aria-hidden="true">{[1,2,3,4].map(n=><span key={n} className={`h-1 rounded-full ${n<=step?'bg-violet-600':'bg-violet-100'}`}/>)}</div>}
        <h1 ref={ref} tabIndex={-1} className="font-display text-[clamp(1.6rem,4vw,2.3rem)] font-extrabold leading-tight tracking-tight outline-none">{headings[step][0]}</h1>
        <p className="mb-5 mt-2 text-sm leading-relaxed text-slate-600">{headings[step][1]}</p>
        <div className="mb-5 grid gap-2">
          {step===0&&<><p className="flex items-center gap-3 rounded-xl bg-violet-50 p-3 text-sm font-bold"><Clock3 size={18}/> Bir odak görevi seç</p><p className="flex items-center gap-3 rounded-xl bg-violet-50 p-3 text-sm font-bold"><BatteryCharging size={18}/> Bitirince mola süresi kazan</p><p className="text-xs leading-relaxed text-slate-600">Bu web sürümü bir odak planlayıcısıdır. Telefonundaki diğer uygulamaları gerçekten kilitlemez.</p></>}
          {step===1&&goals.map(([id,label,hint])=>option(label,goal===id,()=>G(id),hint))}
          {step===2&&times.map(([id,label,hint])=>option(label,time===id,()=>T(id),hint))}
          {step===3&&<div className="grid grid-cols-2 gap-2">{[...new Set([15,30,45,60,90,120,limit])].sort((a,b)=>a-b).map(n=>option(n+' dakika',limit===n,()=>L(n)))}</div>}
          {step===4&&<><div className="grid grid-cols-2 gap-2">{initialApps.map(a=>option(a.name,apps.includes(a.id),()=>A(old=>old.includes(a.id)?old.filter(i=>i!==a.id):[...old,a.id])))}</div><p className="rounded-xl bg-violet-50 p-3 text-xs leading-relaxed"><strong>{limit} dk günlük mola.</strong> {tips[time]}</p></>}
        </div>
        <button type="button" disabled={disabled} onClick={next} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#51369A] px-4 font-bold text-white disabled:opacity-45">{step===4?'Planımı aç':step===0?'Planımı kur':'Devam et'} <ArrowRight size={18}/></button>
        {step===0&&<button type="button" onClick={onQuickStart} className="mt-2 min-h-11 w-full text-sm font-bold text-violet-800">Şimdilik atla</button>}
      </section>
    </div>
  </main>;
}
