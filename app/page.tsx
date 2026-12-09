"use client";

import { SearchBox } from "@/app/components/SearchBox";
import { Tile } from "@/app/components/Tile";
import data from "@/data/language.json";
import { compare, Language } from "@/lib/compare";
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

  useEffect(() => {
    setTarget(languages[Math.floor(Math.random() * languages.length)]);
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

        {solved ? (
          <p className="text-center text-green-400">Correct: {target.name}</p>
        ) : (
          <SearchBox
            options={languages.map((l) => l.name)}
            exclude={guesses.map((g) => g.name)}
            onPick={guessByName}
          />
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
