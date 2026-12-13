import React, { useMemo, useState } from 'react';
import { BatteryCharging, Check, Clock, Heart, Plus, Search, Trash2 } from 'lucide-react';
import { EarnRatio, FocusTask, TaskArtId, TaskCategory, TaskMode } from '../types/app';
import { formatCompactMinutes, getEarnMultiplier } from '../data/defaults';
import { TaskIllustration } from './TaskIllustration';
import { PuzzleRecharge } from './PuzzleRecharge';

interface TasksLibraryProps {
  tasks: FocusTask[];
  puzzleDay: string;
  lastPuzzleDate?: string;
  onPuzzleComplete: (day: string, answers: string[]) => void;
  balanceSeconds: number;
  earnRatio: EarnRatio;
  onStartTask: (task: FocusTask) => void;
  onToggleFavorite: (id: string) => void;
  onToggleTodayPlan: (id: string) => void;
  onCreateTask: (payload: {
    title: string;
    category: TaskCategory;
    artId: TaskArtId;
    mode: TaskMode;
    durationMin: number;
  }) => void;
  onDeleteCustomTask: (id: string) => void;
}

const FILTER_TABS: { id: 'all' | 'favorites' | TaskCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'favorites', label: 'Favoriler' },
  { id: 'ders', label: 'Ders çalış' },
  { id: 'is', label: 'İş' },
  { id: 'spor', label: 'Spor' },
  { id: 'okuma', label: 'Okuma' },
  { id: 'zihin', label: 'Zihin' },
];

export function TasksLibrary({
  tasks,
  puzzleDay,
  lastPuzzleDate,
  onPuzzleComplete,
  balanceSeconds,
  earnRatio,
  onStartTask,
  onToggleFavorite,
  onToggleTodayPlan,
  onCreateTask,
  onDeleteCustomTask,
}: TasksLibraryProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites' | TaskCategory>('all');
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('is');
  const [mode, setMode] = useState<TaskMode>('timer');
  const [durationMin, setDurationMin] = useState(15);

  const multiplier = getEarnMultiplier(earnRatio);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filter === 'favorites' && !task.favorite) return false;
      if (filter !== 'all' && filter !== 'favorites' && task.category !== filter) return false;
      if (search.trim() && !task.title.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const artByCat: Record<TaskCategory, TaskArtId> = {
      spor: 'sport',
      okuma: 'book',
      ders: 'study',
      is: 'homework',
      zihin: 'meditate',
    };
    onCreateTask({
      title: title.trim(),
      category,
      artId: mode === 'reps' ? 'pushup' : artByCat[category],
      mode,
      durationMin,
    });
    setTitle('');
    setDurationMin(15);
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      {/* Header matching reference "Şarj et" screen */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#17202E] tracking-tight">
            Şarj et
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Odaklanarak veya kısa bulmacalar çözerek pil kazan.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white shadow-[0_6px_18px_rgba(23,32,46,0.07)] border border-slate-100 shrink-0 whitespace-nowrap">
          <BatteryCharging className="w-5 h-5 text-[#22B84A] shrink-0" />
          <span className="font-display font-extrabold text-sm text-[#17202E] tabular-nums">
            {formatCompactMinutes(Math.floor(balanceSeconds / 60))}
          </span>
        </div>
      </div>

      <PuzzleRecharge key={puzzleDay} day={puzzleDay} completed={lastPuzzleDate === puzzleDay} onComplete={onPuzzleComplete} />

      {/* Search + Add Custom Task Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Görev ara"
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22B84A]"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="h-12 px-5 rounded-2xl btn-tactile-green text-white font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yeni görev
        </button>
      </div>

      {/* Custom Task Creation Drawer */}
      {showCreate && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-[26px] bg-white shadow-md border border-slate-100 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-base text-[#17202E]">
              Yeni görev oluştur
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              Kapat
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Gitar çalış"
              required
              maxLength={40}
              className="col-span-2 sm:col-span-12 md:col-span-4 min-w-0 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22B84A]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              aria-label="Kategori"
              className="col-span-1 sm:col-span-4 md:col-span-2 min-w-0 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
            >
              <option value="spor">Spor</option>
              <option value="okuma">Okuma</option>
              <option value="ders">Ders çalış</option>
              <option value="is">İş</option>
              <option value="zihin">Zihin</option>
            </select>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as TaskMode)}
              aria-label="Tür"
              className="col-span-1 sm:col-span-3 md:col-span-2 min-w-0 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
            >
              <option value="timer">Dakika</option>
              <option value="reps">Tekrar</option>
            </select>
            <input
              type="number"
              min={5}
              max={120}
              value={durationMin}
              onChange={(e) => setDurationMin(Math.max(5, Math.min(120, Number(e.target.value))))}
              aria-label="Miktar"
              className="col-span-1 sm:col-span-2 md:col-span-2 min-w-0 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono font-bold text-center"
            />
            <button
              type="submit"
              className="col-span-1 sm:col-span-3 md:col-span-2 h-11 rounded-xl bg-[#1C2634] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              Ekle
            </button>
          </div>
        </form>
      )}

      {/* Horizontal Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-10 px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1C2634] text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:border-slate-300'
              }`}
            >
              {tab.id === 'favorites' && (
                <Heart className={`w-3.5 h-3.5 ${active ? 'fill-white' : 'fill-slate-600'}`} />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Playful Illustrated Task Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="p-10 rounded-[28px] bg-white border border-slate-100 text-center space-y-1.5">
          <p className="font-display font-bold text-lg text-[#17202E]">Görev bulunamadı</p>
          <p className="text-sm text-slate-500">Aramanı temizle veya yeni görev oluştur.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredTasks.map((task) => {
            const perMinRate = multiplier === 1 ? '1 dk' : `${multiplier} dk`;
            return (
              <article
                key={task.id}
                className="relative min-w-0 p-3.5 sm:p-5 rounded-[26px] sm:rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 flex flex-col items-center text-center justify-between gap-2.5 sm:gap-3 hover:-translate-y-0.5 transition-transform"
              >
                {/* Favorite / Delete actions */}
                <div className="w-full flex items-center justify-between">
                  {task.custom ? (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTask(task.id)}
                      aria-label="Görevi sil"
                      className="w-8 h-8 rounded-full bg-slate-50 text-slate-400 hover:text-rose-500 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="w-8 h-8" />
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(task.id)}
                    aria-label={task.favorite ? 'Favoriden çıkar' : 'Favoriye ekle'}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      task.favorite ? 'bg-rose-50 text-[#F45D86]' : 'bg-slate-50 text-slate-300 hover:text-rose-400'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${task.favorite ? 'fill-[#F45D86]' : ''}`} />
                  </button>
                </div>

                {/* Clickable main area to start task */}
                <button
                  type="button"
                  onClick={() => onStartTask(task)}
                  className="w-full min-w-0 flex flex-col items-center gap-2 cursor-pointer group"
                >
                  <div className="group-hover:scale-105 transition-transform">
                    <TaskIllustration artId={task.artId} size={68} />
                  </div>
                  <h3 className="w-full font-display font-extrabold text-base sm:text-lg text-[#17202E] leading-tight line-clamp-2 break-words">
                    {task.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-400 inline-flex items-center justify-center flex-wrap gap-1 leading-tight">
                    {task.inTodayPlan ? (
                      <span className="text-[#22B84A] inline-flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3] shrink-0" />
                        Bugünün listesinde
                      </span>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>Dakikada {perMinRate}</span>
                      </>
                    )}
                  </p>
                </button>

                {/* Quick toggle today's list */}
                <button
                  type="button"
                  onClick={() => onToggleTodayPlan(task.id)}
                  className="w-full h-9 px-2 rounded-xl bg-[#F6F8FC] hover:bg-slate-100 text-[11px] font-bold text-slate-500 transition-colors cursor-pointer truncate"
                >
                  {task.inTodayPlan ? 'Listeden çıkar' : '+ Bugüne ekle'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
