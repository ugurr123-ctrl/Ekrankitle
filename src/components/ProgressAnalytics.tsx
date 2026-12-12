import { useState } from 'react';
import { BookOpen, Flame, Zap } from 'lucide-react';
import { AppState } from '../types/app';
import { formatCompactMinutes } from '../data/defaults';

interface ProgressAnalyticsProps {
  state: AppState;
  now: number;
}

export function ProgressAnalytics({ state, now }: ProgressAnalyticsProps) {
  const todayIdx = new Date(now).getDay();
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const selectedIdx = pickedDay ?? todayIdx;
  const orderedDays = Array.from({length: 7}, (_, offset) => (todayIdx + 1 + offset) % 7);

  const totalEarnedWeek = state.weeklyStats.reduce((s, d) => s + d.earnedMin, 0);
  const totalSpentWeek = state.weeklyStats.reduce((s, d) => s + d.spentMin, 0);
  const maxVal = Math.max(
    80,
    ...state.weeklyStats.map((d) => Math.max(d.earnedMin, d.spentMin))
  );
  const selectedDay = state.weeklyStats[selectedIdx] ?? state.weeklyStats[0];

  return (
    <div className="space-y-6">
      {/* Header matching screenshot 15 */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#17202E] tracking-tight">
          İlerleme
        </h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          Açtığından fazlasını şarj et. Oyun bu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Streak Card + Bottom 2 KPI tiles */}
        <div className="lg:col-span-5 space-y-5">
          {/* Fiery Streak Card */}
          <section className="p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 space-y-5">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-b from-amber-100 to-orange-100 flex items-center justify-center shrink-0">
                <Flame className="w-8 h-8 sm:w-10 sm:h-10 text-orange-500 fill-orange-400" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17202E] tabular-nums leading-tight">
                  {state.streakDays} günlük seri
                </h2>
                <p className="text-sm font-semibold text-slate-400">
                  En iyi: {state.bestStreakDays} gün
                </p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {orderedDays.map((i) => { const day = state.weeklyStats[i]; return (
                <div key={day.dayKey} className="min-w-0 flex flex-col items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400">
                    {day.label.slice(0, 1)}
                  </span>
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 ${
                      day.streakMet
                        ? 'bg-orange-50 text-orange-500'
                        : i === todayIdx
                          ? 'border-2 border-dashed border-[#F45D86] text-[#F45D86]'
                          : 'bg-slate-100 text-slate-300'
                    }`}
                  >
                    {day.streakMet ? (
                      <Flame className="w-4 h-4 fill-orange-400 text-orange-500" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 fill-current" />
                    )}
                  </div>
                </div>
              ); })}
            </div>

            <p className="text-xs font-semibold text-slate-400 text-center">
              Bir odak görevi kaydettiğin ardışık günler sayılır.
            </p>
          </section>

          {/* 2 Bottom Summary Cards matching reference */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="min-w-0 p-3.5 sm:p-5 rounded-[24px] bg-white shadow-[0_6px_18px_rgba(23,32,46,0.06)] border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-400" />
              </div>
              <div className="min-w-0 w-full">
                <p className="font-display font-extrabold text-base sm:text-lg text-[#17202E] tabular-nums leading-tight truncate">
                  {formatCompactMinutes(totalEarnedWeek)}
                </p>
                <p className="text-xs font-semibold text-slate-400 truncate">toplam şarj</p>
              </div>
            </div>

            <div className="min-w-0 p-3.5 sm:p-5 rounded-[24px] bg-white shadow-[0_6px_18px_rgba(23,32,46,0.06)] border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-rose-50 text-[#F45D86] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 w-full">
                <p className="font-display font-extrabold text-base sm:text-lg text-[#17202E] tabular-nums leading-tight truncate">
                  {state.completedTasksTotal}
                </p>
                <p className="text-xs font-semibold text-slate-400 truncate">yapılan görev</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: "Bu hafta" Vibrant Dual-Bar Chart */}
        <section className="lg:col-span-7 p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-extrabold text-[#17202E]">Son 7 gün</h2>
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16C653]" />
                Şarj
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F45D86]" />
                Mola kullanımı
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-6 sm:gap-7">
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#16C653] tabular-nums leading-none">
                +{totalEarnedWeek}
              </p>
              <span className="text-xs font-semibold text-slate-400">dk şarj</span>
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#F45D86] tabular-nums leading-none">
                {totalSpentWeek}
              </p>
              <span className="text-xs font-semibold text-slate-400">dk mola</span>
            </div>
          </div>

          {/* Rounded Bar Columns */}
          <div className="h-56 grid grid-cols-7 gap-1 sm:gap-2.5 items-end pt-4 border-t border-slate-100">
            {orderedDays.map((idx) => {
              const day = state.weeklyStats[idx];
              const earnedH = day.earnedMin>0?Math.max(10, Math.round((day.earnedMin / maxVal) * 100)):0;
              const spentH = day.spentMin>0?Math.max(10, Math.round((day.spentMin / maxVal) * 100)):0;
              const active = idx === selectedIdx;
              return (
                <button
                  key={day.dayKey}
                  type="button"
                  onClick={() => setPickedDay(idx)}
                  aria-pressed={active}
                  className={`min-w-0 h-full flex flex-col justify-end items-center gap-2 rounded-2xl p-1 sm:p-1.5 transition-colors cursor-pointer ${
                    active ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                  }`}
                >
                  <div className="w-full flex-1 flex items-end justify-center gap-1 sm:gap-1.5">
                    <div
                      className="w-2 sm:w-3.5 rounded-full bg-[#16C653] transition-all duration-300"
                      style={{ height: `${earnedH}%` }}
                    />
                    <div
                      className="w-2 sm:w-3.5 rounded-full bg-[#F45D86] transition-all duration-300"
                      style={{ height: `${spentH}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-bold truncate max-w-full ${
                      active ? 'text-[#17202E]' : 'text-slate-400'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-slate-500">{selectedDay.label} özeti</span>
            <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
              <span className="text-[#16C653]">+{selectedDay.earnedMin} dk şarj</span>
              <span className="text-[#F45D86]">{selectedDay.spentMin} dk mola</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
