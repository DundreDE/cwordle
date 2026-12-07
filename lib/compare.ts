export type Language = {
  name: string;
  year: number;
  typing: "static" | "dynamic";
  paradigms: string[];
};

export type Status = "correct" | "partial" | "wrong";

export function compare(guess: Language, target: Language) {
  const shared = guess.paradigms.filter((p) => target.paradigms.includes(p));
  const sameList =
    shared.length === target.paradigms.length &&
    shared.length === guess.paradigms.length;

  return {
    year:
      guess.year === target.year
        ? "correct"
        : guess.year < target.year
          ? "later"
          : "earlier",
    typing: (guess.typing === target.typing ? "correct" : "wrong") as Status,
    paradigms: (sameList
      ? "correct"
      : shared.length
        ? "partial"
        : "wrong") as Status,
  };
}

export function dailyIndex(count: number, now = new Date()) {
  const day = now.toLocaleDateString("en-Ca", { timeZone: "Europe/Berlin" });
  return (Date.parse(day) / 86_400_000) % count;
}
