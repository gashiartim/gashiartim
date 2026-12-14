import { escapeXml } from "./canvas.ts";

export interface ReadmeImage {
  file: string;
  alt: string;
  widthPercent: number;
  href?: string;
}

export const ASSET_DIRECTORY = "assets";
const START_MARKER = "<!-- profile:start -->";
const END_MARKER = "<!-- profile:end -->";

function imageTag(image: ReadmeImage): string {
  const img = `<img src="./${ASSET_DIRECTORY}/${image.file}" alt="${escapeXml(image.alt)}" width="${image.widthPercent}%" align="top">`;
  return image.href ? `<a href="${escapeXml(image.href)}">${img}</a>` : img;
}

export function renderReadme(rows: ReadmeImage[][]): string {
  const body = rows.map((row) => row.map(imageTag).join("")).join("\n");
  return `${START_MARKER}\n<div align="center">\n${body}\n</div>\n${END_MARKER}\n`;
}
