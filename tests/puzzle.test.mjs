import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beginBreak, breakOptions, dateKey } from '../src/data/vault.ts';
import { createInitialState } from '../src/data/defaults.ts';
import { dailyPuzzle, earnPuzzleReward } from '../src/data/puzzle.ts';

const date = new Date(2026, 11, 13, 12, 0);
const key = dateKey(date);
const solved = (day) => dailyPuzzle(day).map(q => q.answer);

test('daily puzzle has three distinct tasks and no duplicate choices through a calendar year', () => {
  const unique = new Set();
  for (let i = 0; i < 365; i++) {
    const d = new Date(2026, 0, 1+i);
    const questions = dailyPuzzle(dateKey(d));
    assert.equal(questions.length, 3);
    assert.equal(new Set(questions.map(q=>q.category)).size, 3);
    for (const q of questions) {
      assert.equal(new Set(q.choices).size, 4);
      assert.equal(q.choices.filter(choice => choice === q.answer).length, 1);
    }
    unique.add(JSON.stringify(questions));
  }
  assert.equal(unique.size, 365);
});

test('wrong answers and incomplete sets credit nothing; valid sets credit 3 minutes once', () => {
  const initial = createInitialState();
  const answers = solved(key);
  assert.equal(earnPuzzleReward(initial, +date, key, [answers[0]]), initial);
  assert.equal(earnPuzzleReward(initial, +date, key, [...answers.slice(0, 2), 'wrong']), initial);
  const rewarded = earnPuzzleReward(initial, +date, key, answers);
  assert.equal(rewarded.balanceSeconds, initial.balanceSeconds + 180);
  assert.equal(rewarded.completedTasksTotal, initial.completedTasksTotal + 1);
  assert.equal(rewarded.weeklyStats[date.getDay()].earnedMin, 3);
  assert.equal(rewarded.logs[0].id, `puzzle-${key}`);
  const restored = JSON.parse(JSON.stringify(rewarded));
  assert.equal(earnPuzzleReward(restored, +date + 1000, key, answers), restored);
});

test('a previous day’s answers cannot credit after midnight; next day can earn again', () => {
  const initial = createInitialState();
  const rewarded = earnPuzzleReward(initial, +date, key, solved(key));
  const next = new Date(2026, 11, 14, 0, 1);
  const nextKey = dateKey(next);
  assert.equal(earnPuzzleReward(rewarded, +next, key, solved(key)), rewarded);
  const credited = earnPuzzleReward(rewarded, +next, nextKey, solved(nextKey));
  assert.equal(credited.lastPuzzleDate, nextKey);
  assert.equal(credited.balanceSeconds, rewarded.balanceSeconds + 180);
  assert.equal(credited.streakDays, 2);
});

test('puzzle loads battery without suppressing night lock, daily cap, or active break reservation', () => {
  const initial = createInitialState();
  const appId = initial.lockedApps[0].id;
  const state = {
    ...initial, balanceSeconds: 600,
    profile: { ...initial.profile, dailyLimitMin: 3 },
    rules: { ...initial.rules, nightLockEnabled: true, nightLockStart: '22:00', nightLockEnd: '07:00' },
    lockedApps: initial.lockedApps.map(a => a.id === appId ? { ...a, locked: true } : a),
  };
  const started = beginBreak(state, +date, appId, 2);
  assert.equal(started.balanceSeconds, 480);
  const rewarded = earnPuzzleReward(started, +date+30000, key, solved(key));
  assert.equal(rewarded.balanceSeconds, 660);
  assert.equal(rewarded.unlockedUntil, started.unlockedUntil);
  assert.equal(breakOptions(rewarded, +date+30000, appId).maxMinutes, 0);
  const noBreak = earnPuzzleReward(state, +date, key, solved(key));
  assert.equal(breakOptions(noBreak, +date, appId).maxMinutes, 3);
  assert.equal(breakOptions(noBreak, +new Date(2026, 11, 13, 22), appId).maxMinutes, 0);
});
