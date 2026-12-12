import type { AppState } from '../types/app';

export function dateKey(d: Date) { return [d.getFullYear(), d.getMonth()+1,d.getDate()].join('-'); }
function minutesOfDay(s: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return null;
  const [h,m]=s.split(':').map(Number); return h*60+m;
}
const finite = (v: unknown) => typeof v==='number'&&Number.isFinite(v)?Math.max(0,v):0;
export function rollover(s:AppState, now:number):AppState {
  const d=new Date(now), key=dateKey(d);
  if(!s.usageDate) return {...s,usageDate:key,spentTodaySeconds:finite(s.spentTodaySeconds)};
  if(s.usageDate===key)return s;
  // A week bucket is reused by weekday. Clear slots for elapsed calendar days.
  const [y,m,day]=s.usageDate.split('-').map(Number);
  const old=Date.UTC(y,m-1,day), next=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
  const diff=Math.round((next-old)/86400000);
  const clear=new Set<number>();
  if(!(diff>0&&diff<7)) for(let i=0;i<7;i++)clear.add(i);
  else for(let i=0;i<diff;i++)clear.add((d.getDay()-i+7)%7);
  const yesterday = new Date(d);
  yesterday.setDate(yesterday.getDate()-1);
  const streakIsCurrent = s.lastEarnDate === key || s.lastEarnDate === dateKey(yesterday);
  return {...s,usageDate:key,spentTodaySeconds:0,streakDays:streakIsCurrent ? s.streakDays : 0,
    tasks:s.tasks.map(t=>({...t,completedToday:false})),
    lockedApps:s.lockedApps.map(a=>({...a,dailySpentMin:0,dailySpentSeconds:0})),
    weeklyStats:s.weeklyStats.map((r,i)=>clear.has(i)?{...r,earnedMin:0,spentMin:0,streakMet:false}:r)};
}
export function settleBreak(s:AppState,now:number,force=false):AppState {
  const end=s.unlockedUntil;
  if(end===null)return rollover(s,now);
  const start=s.unlockStartedAt;
  if(start==null || !Number.isFinite(start) || end<start || !s.activeUnlockedAppId) return rollover({...s,unlockedUntil:null,activeUnlockedAppId:null,unlockStartedAt:null},now);
  if(!force&&now<end&&now>=start)return s;
  const reserved=Math.max(0,Math.round((end-start)/1000));
  const used=Math.min(reserved,Math.max(0,Math.ceil((now-start)/1000)));
  const day=new Date(start).getDay(), app=s.lockedApps.find(a=>a.id===s.activeUnlockedAppId);
  const spent=finite(s.spentTodaySeconds);
  const next={...s,balanceSeconds:finite(s.balanceSeconds)+reserved-used,spentTodaySeconds:spent+used,unlockedUntil:null,unlockStartedAt:null,activeUnlockedAppId:null,
    lockedApps:s.lockedApps.map(a=>{
      if(a.id!==s.activeUnlockedAppId)return a;
      const seconds=(a.dailySpentSeconds??(a.dailySpentMin*60))+used;
      return {...a,dailySpentSeconds:seconds,dailySpentMin:Math.floor(seconds/60)};
    }),
    weeklyStats:s.weeklyStats.map((r,i)=>i===day?{...r,spentMin:Math.floor((spent+used)/60)}:r),
    logs:used===0?s.logs:[{id:`break-${start}`,type:'spend' as const,label:`${app?.name??'Uygulama'} molası`,minutes:Math.round(used/60*10)/10,timestamp:new Date(start).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),dayIndex:day},...s.logs].slice(0,40)};
  return rollover(next,now);
}
export function breakOptions(s:AppState, now:number, appId:string) {
  const d=new Date(now), minute=d.getHours()*60+d.getMinutes(), app=s.lockedApps.find(a=>a.id===appId);
  const block=(message:string)=>({maxMinutes:0,message});
  if(!app?.locked)return block('Bu uygulama mola planında seçili değil.');
  if(s.unlockedUntil!==null&&s.unlockedUntil>now)return block('Önce devam eden molayı bitir.');
  const midnight=new Date(d); midnight.setHours(24,0,0,0);
  let cutoff=midnight.getTime();
  if(s.rules.nightLockEnabled){
    const start=minutesOfDay(s.rules.nightLockStart),end=minutesOfDay(s.rules.nightLockEnd);
    if(start!==null&&end!==null&&start!==end){
      const inNight=start<end?minute>=start&&minute<end:minute>=start||minute<end;
      if(inNight)return block('Gece kilidi açık. Gece aralığında yeni mola başlayamaz.');
      if(minute<start){const boundary=new Date(d);boundary.setHours(Math.floor(start/60),start%60,0,0);cutoff=Math.min(cutoff,boundary.getTime());}
    }
  }
  const cap=finite(s.profile.dailyLimitMin)*60-finite(s.spentTodaySeconds);
  const maxMinutes=Math.max(0,Math.floor(Math.min(finite(s.balanceSeconds),cap,(cutoff-now)/1000)/60));
  if(maxMinutes>0)return {maxMinutes,message:null};
  if(cap<60)return block('Bugünkü mola sınırına ulaştın.');
  if(s.balanceSeconds<60)return block('Mola açmak için en az 1 dakika pil kazan.');
  return block('Bir sonraki kilit saatine bir dakikadan az kaldı.');
}
export function dailyBreakBudget(s: AppState, now: number) {
  const current = settleBreak(s, now);
  const used = finite(current.spentTodaySeconds);
  const reserved = current.unlockedUntil === null ? 0 : Math.max(0, Math.round((current.unlockedUntil - (current.unlockStartedAt ?? current.unlockedUntil))/1000));
  const runningUsed = reserved === 0 ? 0 : Math.min(reserved, Math.max(0, Math.floor((now - (current.unlockStartedAt ?? now))/1000)));
  const limit = finite(current.profile.dailyLimitMin)*60;
  return {limit, used: used+runningUsed, reserved: reserved-runningUsed, available: Math.max(0,limit-used-reserved)};
}

export function beginBreak(s:AppState,now:number,appId:string,minutes:number):AppState {
  const ready=settleBreak(s,now);
  if(!Number.isInteger(minutes)||minutes<1||minutes>breakOptions(ready,now,appId).maxMinutes)return ready;
  return {...ready,unlockStartedAt:now,unlockedUntil:now+minutes*60000,activeUnlockedAppId:appId,balanceSeconds:ready.balanceSeconds-minutes*60};
}
