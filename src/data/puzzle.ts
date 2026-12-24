import type { AppState } from '../types/app';
import { dateKey, settleBreak } from './vault';

export const PUZZLE_REWARD_MINUTES = 3;
export const PUZZLE_TITLE = 'Günün bulmacası';

type Question = {
  category: string;
  prompt: string;
  choices: string[];
  answer: string;
  hint: string;
};

const logic = [
  { prompt: 'Ada, Bora’dan önce; Cem, Bora’dan sonra geldi. Ortada kim var?', answer: 'Bora', wrong: ['Ada', 'Cem', 'Belirsiz'], hint: 'Bir kişi Bora’dan önce, bir kişi sonra geldi.' },
  { prompt: 'Bütün kareler dikdörtgendir. Hangisi kesinlikle doğrudur?', answer: 'Bir kare dikdörtgendir.', wrong: ['Her dikdörtgen karedir.', 'Karelerin köşesi yoktur.', 'Dikdörtgenler eş kenarlıdır.'], hint: 'İlk cümledeki kapsama yönünü tersine çevirme.' },
  { prompt: 'Kutuda kırmızı veya mavi bir top var. Top kırmızı değilse nedir?', answer: 'Mavi', wrong: ['Kırmızı', 'Yeşil', 'Belirsiz'], hint: 'Başta sadece iki olasılık veriliyor.' },
  { prompt: 'Umut en uzun değil. Suna, hem Umut’tan hem Deniz’den uzun. En uzun kim?', answer: 'Suna', wrong: ['Umut', 'Deniz', 'Belirsiz'], hint: 'İkinci cümle Suna’yı iki kişiyle de karşılaştırıyor.' },
  { prompt: 'İki gün sonra cuma olacak. Bugün hangi gün?', answer: 'Çarşamba', wrong: ['Salı', 'Perşembe', 'Cumartesi'], hint: 'Cumadan takvimde iki gün geri git.' },
  { prompt: 'Üç kutudan biri boş. İlk kutu dolu, son kutu da dolu. Boş olan hangisi?', answer: 'Ortadaki kutu', wrong: ['İlk kutu', 'Son kutu', 'Belirsiz'], hint: 'Dolu olduğu bilinen iki seçeneği ele.' },
  { prompt: 'Ali’nin bileti Ece’ninkinden ucuz, Ece’ninki de Can’ınkinden ucuz. En pahalı bilet kimin?', answer: 'Can', wrong: ['Ece', 'Ali', 'Belirsiz'], hint: 'Fiyat sırası Ali’den Ece’ye ve Ece’den Can’a yükseliyor.' },
  { prompt: 'Ece üçüncü sırada. Ece’nin hemen önündeki kişi hangi sırada?', answer: 'İkinci', wrong: ['Birinci', 'Üçüncü', 'Dördüncü'], hint: 'Ece’nin sıra numarasından bir çıkar.' },
];

function makeQuestion(category: string, prompt: string, answer: string, wrong: string[], hint: string, shift: number): Question {
  const choices = [...wrong];
  choices.splice(shift % 4, 0, answer);
  return { category, prompt, choices, answer, hint };
}

export function dailyPuzzle(key: string): Question[] {
  const [year, month, day] = key.split('-').map(Number);
  const stamp = Math.max(0, Math.floor(Date.UTC(year, month - 1, day) / 86400000));
  const first = 2 + stamp % 9;
  const step = 3 + stamp % 7;
  const numbers = [first, first + step, first + 2 * step, first + 3 * step];
  const expected = first + 4 * step;
  const boxes = 2 + stamp % 5;
  const pieces = 3 + stamp % 5;
  const taken = 1 + stamp % (boxes * pieces - 2);
  const remainder = boxes * pieces - taken;
  const selected = logic[stamp % logic.length];
  return [
    makeQuestion('Sayı örüntüsü', `${numbers.join('  ·  ')}  ·  ?`, String(expected), [String(expected - 1), String(expected + 1), String(expected + step)], 'Ardışık iki sayı arasındaki farkı bul. Her adımda aynı fark var.', stamp),
    makeQuestion('Mantık', selected.prompt, selected.answer, selected.wrong, selected.hint, stamp + 1),
    makeQuestion('Hızlı hesap', `${boxes} kutunun her birinde ${pieces} jeton var. Toplamdan ${taken} jeton alınırsa kaç jeton kalır?`, String(remainder), [String(remainder - 1), String(remainder + 1), String(boxes * pieces + 2)], 'Önce bütün kutulardaki jetonları bul, sonra alınanları çıkar.', stamp + 3),
  ];
}

export function earnPuzzleReward(state: AppState, now: number, key: string, answers: string[]): AppState {
  const date = new Date(now);
  if (dateKey(date) !== key || state.lastPuzzleDate === key) return state;
  const puzzle = dailyPuzzle(key);
  if (answers.length !== puzzle.length || !puzzle.every((q, i) => q.answer === answers[i])) return state;
  const prev = settleBreak(state, now);
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  const streak = prev.lastEarnDate === key ? prev.streakDays : prev.lastEarnDate === dateKey(yesterday) ? prev.streakDays + 1 : 1;
  return {
    ...prev,
    lastPuzzleDate: key,
    lastEarnDate: key,
    streakDays: streak,
    bestStreakDays: Math.max(streak, prev.bestStreakDays),
    balanceSeconds: prev.balanceSeconds + PUZZLE_REWARD_MINUTES * 60,
    completedTasksTotal: prev.completedTasksTotal + 1,
    weeklyStats: prev.weeklyStats.map((stat, index) => index === date.getDay()
      ? { ...stat, earnedMin: stat.earnedMin + PUZZLE_REWARD_MINUTES, streakMet: true }
      : stat),
    logs: [{
      id: `puzzle-${key}`,
      type: 'earn',
      label: PUZZLE_TITLE,
      minutes: PUZZLE_REWARD_MINUTES,
      timestamp: date.toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      dayIndex: date.getDay(),
    }, ...prev.logs].slice(0, 40) as AppState['logs'],
  };
}
