import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, BatteryCharging, BrainCircuit, Check, Lightbulb, Zap } from 'lucide-react';
import { dailyPuzzle, PUZZLE_REWARD_MINUTES } from '../data/puzzle';

export function PuzzleRecharge({ day, completed, onComplete }: {
  day: string;
  completed: boolean;
  onComplete: (day: string, answers: string[]) => void;
}) {
  const [answers, setAnswers] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef(false);
  const questions = dailyPuzzle(day);
  const question = answers === null ? null : questions[answers.length];
  useEffect(() => {
    if (focusNext.current) heading.current?.focus();
    focusNext.current = false;
  }, [answers?.length, completed]);

  const start = () => {
    focusNext.current = true;
    setAnswers([]);
    setSelected(null);
    setWrong(false);
  };
  const submit = () => {
    if (!question || answers === null || selected === null) return;
    if (selected !== question.answer) {
      setWrong(true);
      return;
    }
    const next = [...answers, selected];
    focusNext.current = true;
    setAnswers(next);
    setSelected(null);
    setWrong(false);
    if (next.length === questions.length) onComplete(day, next);
  };

  return (
    <section aria-labelledby="daily-puzzle-title" className="relative isolate overflow-hidden rounded-[30px] border border-[#284839] bg-[#142C26] text-white shadow-[0_16px_36px_rgba(22,48,38,.18)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#35624A,transparent_66%)]" />
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[.17em] text-[#D5F9C0] uppercase"><BrainCircuit className="size-4" aria-hidden="true" /> Zihin şarjı</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D5F9C0] px-3 py-1.5 text-xs font-extrabold text-[#1A3428]"><Zap className="size-3.5" aria-hidden="true" /> +{PUZZLE_REWARD_MINUTES} dk</span>
        </div>
        <h2 ref={heading} tabIndex={-1} id="daily-puzzle-title" className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {completed ? 'Bugünkü şarj tamam' : question ? question.category : 'Günün bulmacası'}
        </h2>
        {completed ? (
          <p role="status" className="mt-2 flex items-start gap-2 text-sm leading-6 text-[#E1F4E3]"><Check className="mt-1 size-4 shrink-0 text-[#D5F9C0]" aria-hidden="true" /> {PUZZLE_REWARD_MINUTES} dakika piline eklendi. Yeni tur yarın.</p>
        ) : question && answers !== null ? (
          <>
            <p className="mt-2 text-xs font-bold text-[#D5F9C0]">Soru {answers.length + 1} / {questions.length}</p>
            <div aria-hidden="true" className="mt-2 grid grid-cols-3 gap-2">
              {questions.map((_, index) => <span key={index} className={`h-1.5 rounded-full ${index <= answers.length ? 'bg-[#D5F9C0]' : 'bg-white/20'}`} />)}
            </div>
            <p className="mt-4 text-lg font-bold leading-snug">{question.prompt}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label="Yanıt seçenekleri">
              {question.choices.map((choice) => (
                <button key={choice} type="button" aria-pressed={selected === choice} onClick={() => { setSelected(choice); setWrong(false); }}
                  className={`min-h-12 rounded-xl border px-4 py-2.5 text-left text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${selected === choice ? 'border-[#D5F9C0] bg-[#D5F9C0] text-[#193429]' : 'border-white/25 bg-white/10 text-white hover:bg-white/20'}`}>
                  {choice}
                </button>
              ))}
            </div>
            {wrong && <p role="status" className="mt-3 flex items-start gap-2 rounded-xl bg-black/25 p-3 text-sm text-[#FCEDC8]"><Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> Bir daha dene. {question.hint}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button type="button" onClick={() => { focusNext.current = true; setAnswers(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#E1F4E3]"><ArrowLeft className="size-4" aria-hidden="true" /> Turu bırak</button>
              <button type="button" disabled={selected === null} onClick={submit} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#D5F9C0] px-4 text-sm font-extrabold text-[#193429] disabled:opacity-45">Yanıtı kontrol et <ArrowRight className="size-4" aria-hidden="true" /></button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#E1F4E3]">Üç kısa soru çöz. Örüntü, mantık ve hesap turunu tamamlayınca piline {PUZZLE_REWARD_MINUTES} dakika eklenir.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={start} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#D5F9C0] px-4 text-sm font-extrabold text-[#193429] hover:bg-[#E6FFD8]"><ArrowDownRight className="size-4" aria-hidden="true" /> Bulmacayı başlat</button>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E1F4E3]"><BatteryCharging className="size-4" aria-hidden="true" /> Ödül günde bir kez</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
