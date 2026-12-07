import type { Status } from "@/lib/compare";
import type { ReactNode } from "react";

type Props = {
  status: Status | "neutral";
  arrow?: "up" | "down";
  children: ReactNode;
};

const colors = {
  correct: "bg-green-600",
  partial: "bg-amber-600",
  wrong: "bg-red-600",
  neutral: "bg-stone-600",
};

export function Tile({ status, arrow, children }: Props) {
  return (
    <div
      className={`relative flex aspect-square items-center justify-center border-4 border-stone-300 p-1 text-center text-white shadow-[0_4px_0_#000] ${colors[status]}`}
    >
      {arrow && (
        <div
          className={`absolute inset-3 bg-black/25 [clip-path:polygon(30%_0,70%_0,70%_55%,95%_55%,50%_100%,5%_55%,30%_55%)] ${arrow === "up" ? "rotate-180" : ""}`}
        />
      )}
      <div className="relative text-sm">{children}</div>
    </div>
  );
}
