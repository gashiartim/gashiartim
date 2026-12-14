import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fontkit from "fontkit";
import subsetFont from "subset-font";

export type FontKey = "display" | "displayItalic" | "sans" | "sansBold";

interface FontSource {
  file: string;
  weight?: number;
}

const SOURCES: Record<FontKey, FontSource> = {
  display: { file: "InstrumentSerif-Regular.ttf" },
  displayItalic: { file: "InstrumentSerif-Italic.ttf" },
  sans: { file: "DarkerGrotesque.ttf", weight: 600 },
  sansBold: { file: "DarkerGrotesque.ttf", weight: 800 },
};

interface LoadedFont {
  buffer: Buffer;
  metrics: fontkit.Font;
  weight?: number;
}

export class FontBook {
  private readonly fonts: Record<FontKey, LoadedFont>;

  constructor(directory: string) {
    this.fonts = Object.fromEntries(
      Object.entries(SOURCES).map(([key, source]) => {
        const buffer = readFileSync(join(directory, source.file));
        const font = fontkit.create(buffer) as fontkit.Font;
        const metrics = source.weight ? font.getVariation({ wght: source.weight }) : font;
        return [key, { buffer, metrics, weight: source.weight }];
      }),
    ) as Record<FontKey, LoadedFont>;
  }

  measure(key: FontKey, text: string, size: number, letterSpacing = 0): number {
    const font = this.fonts[key].metrics;
    const advance = font.layout(text).advanceWidth / font.unitsPerEm;
    return advance * size + letterSpacing * Math.max(0, [...text].length - 1);
  }

  async fontFaces(usage: Map<FontKey, Set<string>>): Promise<string> {
    const faces = await Promise.all(
      [...usage.entries()].map(async ([key, glyphs]) => {
        const font = this.fonts[key];
        const subset = await subsetFont(font.buffer, [...glyphs].join(""), {
          targetFormat: "woff2",
          ...(font.weight ? { variationAxes: { wght: font.weight } } : {}),
        });
        return `@font-face{font-family:${key};src:url(data:font/woff2;base64,${subset.toString("base64")}) format("woff2")}`;
      }),
    );
    return faces.join("");
  }
}
