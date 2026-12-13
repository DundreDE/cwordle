"use client";

import { SearchBox } from "@/app/components/SearchBox";
import { Tile } from "@/app/components/Tile";
import infoData from "@/data/info.json";
import data from "@/data/language.json";
import { compare, dailyIndex, Language, Status, todayKey } from "@/lib/compare";
import { renderCard } from "@/lib/shareCard";
import { loadStats, recordResult, Stats } from "@/lib/stats";
import { Pixelify_Sans } from "next/font/google";
import { useEffect, useState } from "react";

type Info = { creator: string; blurb: string; url: string };
const info = infoData as Record<string, Info>;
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
  const [stats, setStats] = useState<Stats | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [guesses, setGuesses] = useState<Language[]>([]);
  const [target, setTarget] = useState<Language | null>(null);
  const [mode, setMode] = useState<"daily" | "endless">("daily");
  const [gaveUp, setGaveUp] = useState(false);

  function newGame(m: "daily" | "endless") {
    setMode(m);
    let restored: Language[] = [];
    let gu = false;

    if (m === "daily") {
      try {
        const raw = localStorage.getItem("cwordle-daily");
        if (raw) {
          const s = JSON.parse(raw);
          if (s.date === todayKey()) {
            restored = (s.guesses as string[])
              .map((n) => languages.find((l) => l.name === n))
              .filter((l): l is Language => !!l);
            gu = !!s.gaveUp;
          }
        }
      } catch {}
    }
    setGuesses(restored);
    setGaveUp(gu);
    setTarget(
      m === "daily"
        ? languages[dailyIndex(languages.length)]
        : languages[Math.floor(Math.random() * languages.length)],
    );
  }

  function save(list: Language[], gu: boolean) {
    if (mode !== "daily") return;
    try {
      localStorage.setItem(
        "cwordle-daily",
        JSON.stringify({
          date: todayKey(),
          guesses: list.map((g) => g.name),
          gaveUp: gu,
        }),
      );
    } catch {}
  }

  useEffect(() => {
    newGame("daily");
  }, []);

  if (!target) return <p className="p-6 text-white">Loading...</p>;

  const solved = guesses.some((g) => g.name === target.name);

  function guessByName(name: string) {
    const guess = languages.find((l) => l.name === name);
    if (!guess || guesses.includes(guess)) return;
    const next = [guess, ...guesses];
    setGuesses(next);
    save(next, gaveUp);

    if (mode === "daily" && guess.name === target!.name) {
      setStats(recordResult(true, next.length));
      setShowStats(true);
    }
  }

  function shareRows(): Status[][] {
    return [...guesses].reverse().map((g) => {
      const r = compare(g, target!);
      const year: Status = g.year === target!.year ? "correct" : "wrong";
      return [year, r.typing, r.paradigms, r.execution, r.uses];
    });
  }

  async function shareImage() {
    try {
      const blob = await renderCard({
        rows: shareRows(),
        title: "cwordle",
        subtitle: mode === "daily" ? todayKey() : "Endless",
        result: solved ? `Solved in ${guesses.length}` : "Gave up",
        fontFamily: pixel.style.fontFamily,
      });
      const file = new File([blob], "cwordle.png", { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cwordle.png";
      document.body.appendChild(a);

      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error("shareImage failed", e);
    }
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
        <div className="text-center">
          <button
            onClick={() => {
              setStats(loadStats());
              setShowStats((v) => !v);
            }}
            className="text-sm text-zinc-400 underline"
          >
            Stats
          </button>
        </div>

        {showStats && stats && (
          <div className="space-y-3 border-4 border-zinc-300 bg-black p-4">
            <div className="grid grid-cols-4 text-center">
              {[
                { l: "Played", v: stats.played },
                {
                  l: "Win %",
                  v: stats.played
                    ? Math.round((stats.won / stats.played) * 100)
                    : 0,
                },
                { l: "Streak", v: stats.streak },
                { l: "Best", v: stats.best },
              ].map((x) => (
                <div key={x.l}>
                  <div className="text-2xl">{x.v}</div>
                  <div className="text-xs text-zinc-400">{x.l}</div>
                </div>
              ))}
            </div>
            {stats.dist.map((n, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-6">{i === 7 ? "8+" : i + 1}</span>
                <div
                  className="bg-green-600 px-1"
                  style={{
                    width: `${Math.max((n / Math.max(1, ...stats.dist)) * 100, n ? 8 : 2)}%`,
                  }}
                >
                  {n}
                </div>
              </div>
            ))}
          </div>
        )}
        {solved || gaveUp ? (
          <div className="space-y-2 text-center">
            <p className={solved ? "text-green-400" : "text-red-400"}>
              {solved ? "Correct" : "Answer"}: {target.name}
            </p>
            {info[target.name] && (
              <div className="mx-auto max-w-md space-y-1 border-4 border-zinc-300 bg-black p-4 text-left">
                <p className="text-lg">{target.name}</p>
                <p className="text-xs text-zinc-400">
                  Created by {info[target.name].creator}, {target.year}
                </p>
                <p className="text-sm"> {info[target.name].blurb}</p>
                <a
                  href={info[target.name].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline"
                >
                  Learn more
                </a>
              </div>
            )}
            <button
              onClick={shareImage}
              className="border-4 border-zinc-300 bg-zinc-600 px-4 py-1"
            >
              Share image
            </button>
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
                onClick={() => {
                  setGaveUp(true);
                  save(guesses, true);
                  if (mode === "daily") {
                    setStats(recordResult(false, guesses.length));
                    setShowStats(true);
                  }
                }}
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
              <Tile status="neutral" delay={0}>
                {g.name}
              </Tile>
              <Tile
                status={arrow ? "wrong" : "correct"}
                arrow={arrow}
                delay={1}
              >
                {g.year}
              </Tile>
              <Tile status={result.typing} delay={2}>
                {g.typing}
              </Tile>
              <Tile status={result.paradigms} delay={3}>
                {g.paradigms.map((p) => (
                  <div key={p} className="text-xs">
                    {p}
                  </div>
                ))}
              </Tile>
              <Tile status={result.execution} delay={4}>
                {g.execution}
              </Tile>
              <Tile status={result.uses} delay={5}>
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
