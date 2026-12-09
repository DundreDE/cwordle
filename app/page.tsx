"use client";

import { SearchBox } from "@/app/components/SearchBox";
import { Tile } from "@/app/components/Tile";
import data from "@/data/language.json";
import { compare, dailyIndex, Language } from "@/lib/compare";
import { Pixelify_Sans } from "next/font/google";
import { useEffect, useState } from "react";

const pixel = Pixelify_Sans({ subsets: ["latin"] });
const languages = data as Language[];
const columns = [
  "Language",
  "Release",
  "Typing",
  "Paradigm",
  "Execution",
  "Uses",
];

export default function Home() {
  const [guesses, setGuesses] = useState<Language[]>([]);
  const [target, setTarget] = useState<Language | null>(null);
  const [mode, setMode] = useState<"daily" | "endless">("daily");
  const [gaveUp, setGaveUp] = useState(false);

  function newGame(m: "daily" | "endless") {
    setMode(m);
    setGuesses([]);
    setGaveUp(false);
    setTarget(
      m === "daily"
        ? languages[dailyIndex(languages.length)]
        : languages[Math.floor(Math.random() * languages.length)],
    );
  }

  useEffect(() => {
    newGame("daily");
  }, []);

  if (!target) return <p className="p-6 text-white">Loading...</p>;

  const solved = guesses.some((g) => g.name === target.name);

  function guessByName(name: string) {
    const guess = languages.find((l) => l.name === name);
    if (!guess || guesses.includes(guess)) return;
    setGuesses([guess, ...guesses]);
  }

  return (
    <div className={`min-h-screen bg-stone-900 text-white ${pixel.className}`}>
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <h1 className="text-center text-4xl font-bold">cwordle</h1>
        <div className="flex justify-center gap-2">
          {(["daily", "endless"] as const).map((m) => (
            <button
              key={m}
              onClick={() => newGame(m)}
              className={`border-4 border-zinc-300 px-4 py-1 ${
                mode === m ? "bg-zinc-600" : "bg-black"
              }`}
            >
              {m === "daily" ? "Daily" : "Endless"}
            </button>
          ))}
        </div>

        {solved || gaveUp ? (
          <div className="space-y-2 text-center">
            <p className={solved ? "text-green-400" : "text-red-400"}>
              {solved ? "Correct" : "Answer"}: {target.name}
            </p>
            {mode === "endless" && (
              <button
                onClick={() => newGame("endless")}
                className="border-4 border-zinc-300 bg-zinc-600 px-4 py-1"
              >
                Play again
              </button>
            )}
          </div>
        ) : (
          <>
            <SearchBox
              options={languages.map((l) => l.name)}
              exclude={guesses.map((g) => g.name)}
              onPick={guessByName}
            />
            {guesses.length >= 3 && (
              <button
                onClick={() => setGaveUp(true)}
                className="text-sm text-zinc-400 underline"
              >
                Give up
              </button>
            )}
          </>
        )}

        {guesses.length > 0 && (
          <div className="grid grid-cols-6 gap-2 text-center text-sm">
            {columns.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        )}

        {guesses.map((g) => {
          const result = compare(g, target);
          const arrow =
            g.year < target.year
              ? "up"
              : g.year > target.year
                ? "down"
                : undefined;
          return (
            <div key={g.name} className="grid grid-cols-6 gap-2">
              <Tile status="neutral">{g.name}</Tile>
              <Tile status={arrow ? "wrong" : "correct"} arrow={arrow}>
                {g.year}
              </Tile>
              <Tile status={result.typing}>{g.typing}</Tile>
              <Tile status={result.paradigms}>
                {g.paradigms.map((p) => (
                  <div key={p} className="text-xs">
                    {p}
                  </div>
                ))}
              </Tile>
              <Tile status={result.execution}>{g.execution}</Tile>
              <Tile status={result.uses}>
                {g.uses.map((u) => (
                  <div key={u} className="text-xs">
                    {u}
                  </div>
                ))}
              </Tile>
            </div>
          );
        })}
      </main>
    </div>
  );
}
