import { Canvas, round } from "../canvas.ts";
import type { FontBook } from "../fonts.ts";
import { color } from "../theme.ts";

export interface Card {
  file: string;
  title: string;
  svg: string;
}

export interface CardContext {
  fonts: FontBook;
  now: Date;
}

export function arrowIcon(x: number, y: number, size: number, stroke: string): string {
  const end = size;
  return `<path d="M${round(x)} ${round(y + end)}L${round(x + end)} ${round(y)}M${round(x + end * 0.3)} ${round(y)}H${round(x + end)}V${round(y + end * 0.7)}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function brandGradient(id: string): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${color.primaryHover}"/><stop offset="1" stop-color="${color.accent}"/></linearGradient>`;
}

export function kicker(canvas: Canvas, x: number, y: number, label: string, fill: string = color.accent): Canvas {
  return canvas.text(x, y, label.toUpperCase(), { font: "sansBold", size: 13, fill, letterSpacing: 2.4 });
}

export function monthYear(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}
