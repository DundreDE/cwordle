import type { Status } from "./compare";

const colors: Record<Status, string> = {
  correct: "#16a34a",
  partial: "#d97706",
  wrong: "#e11d48",
};

export async function renderCard(opts: {
  rows: Status[][];
  title: string;
  subtitle: string;
  result: string;
  fontFamily: string;
}): Promise<Blob> {
  const { rows, title, subtitle, result, fontFamily } = opts;
  await document.fonts.ready;

  const size = 64;
  const gap = 10;
  const w = 600;
  const top = 230;
  const h = top + rows.length * (size + gap) + 50;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1c1917";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#d4d4d8";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 56px ${fontFamily}`;
  ctx.fillText(title, w / 2, 100);
  ctx.fillStyle = "#a1a1aa";
  ctx.font = `24px ${fontFamily}`;
  ctx.fillText(subtitle, w / 2, 145);
  ctx.fillStyle = "#ffffff";
  ctx.font = `32px ${fontFamily}`;
  ctx.fillText(result, w / 2, 200);

  rows.forEach((row, r) => {
    const rowW = row.length * size + (row.length - 1) * gap;
    const x0 = (w - rowW) / 2;
    row.forEach((s, c) => {
      const x = x0 + c * (size + gap);
      const y = top + r * (size + gap);
      ctx.fillStyle = "#000000";
      ctx.fillRect(x, y + 4, size, size);
      ctx.fillStyle = colors[s];
      ctx.fillRect(x, y, size, size);
      ctx.strokeStyle = "#d4d4d8";
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
    });
  });

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("no blob"))),
      "image/png",
    ),
  );
}
