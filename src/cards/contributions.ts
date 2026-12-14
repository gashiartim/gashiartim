import { Canvas, round } from "../canvas.ts";
import { color, layout, mix } from "../theme.ts";
import type { ContributionDay, GithubSnapshot } from "../types.ts";
import { formatCount, kicker, type Card, type CardContext } from "./shared.ts";

const LEVEL_COLORS = [
  color.elevated,
  mix(color.surface, color.primary, 0.45),
  color.primary,
  mix(color.primary, color.accent, 0.55),
  color.accent,
];

export function contributionLevels(days: ContributionDay[]): (count: number) => number {
  const active = days.map((day) => day.count).filter((count) => count > 0).sort((a, b) => a - b);
  if (active.length === 0) return () => 0;
  const quantile = (q: number) => active[Math.min(active.length - 1, Math.floor(q * active.length))];
  const thresholds = [quantile(0.25), quantile(0.5), quantile(0.75)];
  return (count) => {
    if (count <= 0) return 0;
    return 1 + thresholds.filter((threshold) => count > threshold).length;
  };
}

function header(canvas: Canvas, snapshot: GithubSnapshot): void {
  const { padding } = layout;
  kicker(canvas, padding, 58, "Contributions · last 12 months");
  canvas.text(layout.width - padding, 62, formatCount(snapshot.contributions), {
    font: "display",
    size: 44,
    fill: color.text,
    anchor: "end",
  });
}

function legend(canvas: Canvas, y: number): void {
  const { padding } = layout;
  const labelStyle = { font: "sansBold", size: 12, fill: color.textDim, letterSpacing: 1.4 } as const;
  const swatches = LEVEL_COLORS.length * 16;
  const lessX = layout.width - padding - swatches - canvas.measure("MORE", labelStyle) - 16;
  canvas.text(lessX - canvas.measure("LESS", labelStyle) - 10, y + 10, "LESS", labelStyle);
  LEVEL_COLORS.forEach((fill, i) =>
    canvas.raw(`<rect x="${lessX + i * 16}" y="${y}" width="12" height="12" rx="3" fill="${fill}"/>`),
  );
  canvas.text(lessX + swatches + 6, y + 10, "MORE", labelStyle);
}

export async function cityCard({ fonts }: CardContext, snapshot: GithubSnapshot): Promise<Card> {
  const { padding } = layout;
  const weekAxis = { x: 11.4, y: 3.3 };
  const dayAxis = { x: -8.2, y: 6.2 };
  const footprint = 0.82;
  const maxHeight = 78;
  const days = snapshot.weeks.flatMap((week, weekIndex) => week.map((day) => ({ ...day, weekIndex })));
  const maxCount = Math.max(1, ...days.map((day) => day.count));
  const level = contributionLevels(days);

  const project = (w: number, d: number) => ({
    x: w * weekAxis.x + d * dayAxis.x,
    y: w * weekAxis.y + d * dayAxis.y,
  });
  const corners = [project(0, 0), project(snapshot.weeks.length, 0), project(0, 7), project(snapshot.weeks.length, 7)];
  const minX = Math.min(...corners.map((c) => c.x));
  const maxX = Math.max(...corners.map((c) => c.x));
  const maxY = Math.max(...corners.map((c) => c.y));
  const top = 84 + maxHeight;
  const height = top + maxY + 56;
  const offsetX = (layout.width - (maxX - minX)) / 2 - minX;

  const canvas = new Canvas(layout.width, height, fonts).frame();
  header(canvas, snapshot);

  const point = (w: number, d: number, lift: number) => {
    const p = project(w, d);
    return `${round(p.x + offsetX)},${round(p.y + top - lift)}`;
  };
  const polygon = (points: string[], fill: string) => `<polygon points="${points.join(" ")}" fill="${fill}"/>`;

  days
    .sort((a, b) => a.weekIndex + a.weekday - (b.weekIndex + b.weekday) || a.weekIndex - b.weekIndex)
    .forEach((day) => {
      const w = day.weekIndex + (1 - footprint) / 2;
      const d = day.weekday + (1 - footprint) / 2;
      const w2 = w + footprint;
      const d2 = d + footprint;
      const lift = day.count === 0 ? 1.5 : 5 + (maxHeight - 5) * Math.sqrt(day.count / maxCount);
      const base = LEVEL_COLORS[level(day.count)];
      canvas
        .raw(polygon([point(w, d2, 0), point(w2, d2, 0), point(w2, d2, lift), point(w, d2, lift)], mix(base, color.bg, 0.35)))
        .raw(polygon([point(w2, d, 0), point(w2, d2, 0), point(w2, d2, lift), point(w2, d, lift)], mix(base, color.bg, 0.55)))
        .raw(polygon([point(w, d, lift), point(w2, d, lift), point(w2, d2, lift), point(w, d2, lift)], base));
    });

  legend(canvas, height - 44);
  return {
    file: "contributions-city.svg",
    title: `${formatCount(snapshot.contributions)} contributions in the last 12 months, shown as a 3D city`,
    svg: await canvas.render("Contributions city"),
  };
}
