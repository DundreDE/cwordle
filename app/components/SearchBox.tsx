"use client";

import { useState } from "react";

type Props = {
  options: string[];
  exclude: string[];
  onPick: (name: string) => void;
};

export function SearchBox({ options, exclude, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const available = options.filter((o) => !exclude.includes(o));
  const matches = q
    ? [
        ...available.filter((o) => o.toLowerCase().startsWith(q)),
        ...available.filter(
          (o) => !o.toLowerCase().startsWith(q) && o.toLowerCase().includes(q),
        ),
      ].slice(0, 8)
    : [];

  function pick(name: string) {
    onPick(name);
    setQuery("");
    setActive(0);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (q && matches[active]) pick(matches[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Search a language"
        autoComplete="off"
        className="w-full border-4 border-zinc-300 bg-black p-2"
      />
      {open && q && (
        <ul className="absolute z-10 mt-1 max-h-72 w-full overflow-auto border-4 border-zinc-300 bg-black">
          {matches.length === 0 && (
            <li className="p-2 text-zinc-400">No language found</li>
          )}
          {matches.map((m, i) => (
            <li
              key={m}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(m);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer p-2 ${
                i === active ? "bg-zinc-600" : ""
              }`}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
