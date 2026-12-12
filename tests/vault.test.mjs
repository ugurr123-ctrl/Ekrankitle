import test from 'node:test';
import assert from 'node:assert/strict';
import {beginBreak, breakOptions, dailyBreakBudget, dateKey, settleBreak} from '../src/data/vault.ts';
import {createInitialState} from '../src/data/defaults.ts';
const stamp=(h,m=0,sec=0,day=13)=>new Date(2026,11,day,h,m,sec).getTime();
const setup=(time=stamp(12))=>{
  const s=createInitialState();
  return {...s,usageDate:dateKey(new Date(time)),lockedApps:s.lockedApps.map((a,i)=>({...a,locked:i<2}))};
};
test('brand new vault has no demo credits in history, stats or streaks',()=>{
 const s=createInitialState();
 assert.equal(s.logs.length,0);assert.equal(s.streakDays,0);
 assert.equal(s.weeklyStats.every(d=>d.earnedMin+d.spentMin===0),true);
});
test('night permission handles midnight and stops new breaks',()=>{
 const s=setup();
 for(const h of [23,0,8])assert.equal(breakOptions(s,stamp(h),s.lockedApps[0].id).maxMinutes,0);
 assert.equal(breakOptions(s,stamp(9),s.lockedApps[0].id).maxMinutes,15);
 assert.equal(breakOptions(s,stamp(22,58),s.lockedApps[0].id).maxMinutes,2);
});
test('a full active lease uses reserved minutes exactly even if closed or backgrounded',()=>{
 const now=stamp(12),s=setup(now),id=s.lockedApps[0].id;
 const a=beginBreak(s,now,id,5);
 assert.equal(a.balanceSeconds,600);
 assert.equal(beginBreak(a,now+1000,s.lockedApps[1].id,1),a);
 const recovered=settleBreak(JSON.parse(JSON.stringify(a)),now+360000);
 assert.equal(recovered.balanceSeconds,600);assert.equal(recovered.spentTodaySeconds,300);
 assert.equal(recovered.unlockedUntil,null);assert.equal(recovered.logs.length,1);
 assert.equal(settleBreak(recovered,now+361000),recovered);
});
test('early close refunds unused seconds, and cap is enforced in the action itself',()=>{
 const now=stamp(12),s=setup(now);s.profile.dailyLimitMin=6;
 const a=beginBreak(s,now,s.lockedApps[0].id,5);
 const closed=settleBreak(a,now+125000,true);
 assert.equal(closed.balanceSeconds,775);assert.equal(closed.spentTodaySeconds,125);
 assert.equal(breakOptions(closed,now+125000,s.lockedApps[0].id).maxMinutes,3);
 assert.equal(beginBreak(closed,now+125000,s.lockedApps[0].id,4),closed);
});
test('unselected apps, negative minutes and fractional minutes cannot open a break',()=>{
 const now=stamp(12),s=setup(now);
 assert.equal(beginBreak(s,now,s.lockedApps[2].id,1),s);
 for(const n of [-1,0,1.5,NaN,Infinity])assert.equal(beginBreak(s,now,s.lockedApps[0].id,n),s);
});
test('rollover refreshes daily usage and tasks; breaks cannot cross midnight',()=>{
 const now=stamp(23,58),s=setup(now);s.rules.nightLockEnabled=false;
 s.tasks[0].completedToday=true;
 const active=beginBreak(s,now,s.lockedApps[0].id,2);
 const next=settleBreak(active,stamp(0,1,0,14));
 assert.equal(next.balanceSeconds,780);assert.equal(next.spentTodaySeconds,0);
 assert.equal(next.tasks[0].completedToday,false);assert.equal(next.weeklyStats[new Date(now).getDay()].spentMin,2);
});

test('daily budget separates elapsed, reserved and free seconds without double counting',()=>{
 const now=stamp(12),s=setup(now);s.profile.dailyLimitMin=10;
 const a=beginBreak(s,now,s.lockedApps[0].id,5);
 assert.deepEqual(dailyBreakBudget(a,now+120000),{limit:600,used:120,reserved:180,available:300});
 const closed=settleBreak(a,now+120000,true);
 assert.deepEqual(dailyBreakBudget(closed,now+120000),{limit:600,used:120,reserved:0,available:480});
});
test('missed day clears current streak without erasing record or completed task total',()=>{
 const s=setup();
 Object.assign(s,{lastEarnDate:s.usageDate,streakDays:3,bestStreakDays:6,completedTasksTotal:42});
 assert.equal(settleBreak(s,stamp(12,0,0,14)).streakDays,3);
 const late=settleBreak(s,stamp(12,0,0,15));
 assert.equal(late.streakDays,0);
 assert.equal(late.bestStreakDays,6);
 assert.equal(late.completedTasksTotal,42);
});
