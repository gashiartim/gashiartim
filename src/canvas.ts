import type { FontBook, FontKey } from "./fonts.ts";
import { color, layout } from "./theme.ts";

export interface TextStyle {
  font: FontKey;
  size: number;
  fill: string;
  anchor?: "start" | "middle" | "end";
  letterSpacing?: number;
}

const ELLIPSIS = "…";

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function round(value: number): string {
  return String(Math.round(value * 10) / 10);
}

export class Canvas {
  private readonly elements: string[] = [];
  private readonly definitions: string[] = [];
  private readonly usage = new Map<FontKey, Set<string>>();

  constructor(
    readonly width: number,
    readonly height: number,
    private readonly fonts: FontBook,
  ) {}

  frame(fill: string = color.surface): this {
    const { inset, radius } = layout;
    this.elements.push(
      `<rect x="${inset}" y="${inset}" width="${this.width - inset * 2}" height="${this.height - inset * 2}" rx="${radius}" fill="${fill}" stroke="${color.borderMuted}"/>`,
    );
    return this;
  }

  define(definition: string): this {
    this.definitions.push(definition);
    return this;
  }

  raw(element: string): this {
    this.elements.push(element);
    return this;
  }

  text(x: number, y: number, content: string, style: TextStyle): this {
    const glyphs = this.usage.get(style.font) ?? new Set<string>();
    for (const glyph of content) glyphs.add(glyph);
    this.usage.set(style.font, glyphs);
    const spacing = style.letterSpacing ? ` letter-spacing="${style.letterSpacing}"` : "";
    const anchor = style.anchor && style.anchor !== "start" ? ` text-anchor="${style.anchor}"` : "";
    this.elements.push(
      `<text x="${round(x)}" y="${round(y)}" font-family="${style.font}" font-size="${style.size}" fill="${style.fill}"${anchor}${spacing}>${escapeXml(content)}</text>`,
    );
    return this;
  }

  measure(content: string, style: TextStyle): number {
    return this.fonts.measure(style.font, content, style.size, style.letterSpacing);
  }

  wrap(content: string, style: TextStyle, maxWidth: number, maxLines = Infinity): string[] {
    const lines: string[] = [];
    let current = "";
    for (const word of content.split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (current && this.measure(candidate, style) > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    if (lines.length <= maxLines) return lines;
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = this.truncate(`${kept[maxLines - 1]} ${lines[maxLines]}`, style, maxWidth);
    return kept;
  }

  truncate(content: string, style: TextStyle, maxWidth: number): string {
    if (this.measure(content, style) <= maxWidth) return content;
    let shortened = content;
    while (shortened.length > 1 && this.measure(`${shortened}${ELLIPSIS}`, style) > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return `${shortened.trimEnd()}${ELLIPSIS}`;
  }

  async render(title: string): Promise<string> {
    const fontFaces = await this.fonts.fontFaces(this.usage);
    const style = fontFaces ? `<style>${fontFaces}</style>` : "";
    const defs = this.definitions.length ? `<defs>${this.definitions.join("")}</defs>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${escapeXml(title)}"><title>${escapeXml(title)}</title>${style}${defs}${this.elements.join("")}</svg>\n`;
  }
}
