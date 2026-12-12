export type Language = {
  name: string;
  year: number;
  typing: "static" | "dynamic";
  paradigms: string[];
  execution: "compiled" | "interpreted" | "both";
  uses: string[];
};

export type Status = "correct" | "partial" | "wrong";

export function compare(guess: Language, target: Language) {
  return {
    year:
      guess.year === target.year
        ? "correct"
        : guess.year < target.year
          ? "later"
          : "earlier",
    typing: (guess.typing === target.typing ? "correct" : "wrong") as Status,
    paradigms: comapareList(guess.paradigms, target.paradigms),
    uses: comapareList(guess.uses, target.uses),
    execution: (guess.execution === target.execution
      ? "correct"
      : "wrong") as Status,
  };
}

function comapareList(guess: string[], target: string[]): Status {
  const shared = guess.filter((x) => target.includes(x)).length;
  if (shared === target.length && shared === guess.length) return "correct";
  return shared > 0 ? "partial" : "wrong";
}

export function dailyIndex(count: number, now = new Date()) {
  const day = now.toLocaleDateString("en-Ca", { timeZone: "Europe/Berlin" });
  return (Date.parse(day) / 86_400_000) % count;
}

export function todayKey(now = new Date()) {
  return now.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
}
