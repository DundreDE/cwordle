import { todayKey } from "./compare";

export type Stats = {
  played: number;
  won: number;
  streak: number;
  best: number;
  lastWon: string;
  dist: number[];
};

const KEY = "cwordle-stats";
const empty: Stats = {
  played: 0,
  won: 0,
  streak: 0,
  best: 0,
  lastWon: "",
  dist: [0, 0, 0, 0, 0, 0, 0, 0],
};

function dayBefore(key: string) {
  return new Date(Date.parse(key) - 86_400_000).toISOString().slice(0, 10);
}

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY);
    const s: Stats = raw ? { ...empty, ...JSON.parse(raw) } : empty;
    const today = todayKey();

    if (s.lastWon !== today && s.lastWon !== dayBefore(today)) {
      return { ...s, streak: 0 };
    }
    return s;
  } catch {
    return empty;
  }
}

export function recordResult(won: boolean, tries: number): Stats {
  const s = loadStats();
  const today = todayKey();
  const next: Stats = { ...s, dist: [...s.dist], played: s.played + 1 };

  if (won) {
    next.won += 1;
    next.streak = s.lastWon === dayBefore(today) ? s.streak + 1 : 1;
    next.best = Math.max(next.best, next.streak);
    next.lastWon = today;
    next.dist[Math.min(tries, 8) - 1] += 1;
  } else {
    next.streak = 0;
  }

  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  return next;
}
