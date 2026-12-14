import { describe, expect, it } from "vitest";
import { escapeXml } from "../src/canvas.ts";
import { contributionLevels } from "../src/cards/contributions.ts";
import { experienceLabel } from "../src/experience.ts";
import { renderReadme } from "../src/readme.ts";

describe("experienceLabel", () => {
  it("says under 10 years before the tenth anniversary", () => {
    expect(experienceLabel(new Date("2026-12-14"))).toBe("under 10 years");
  });

  it("switches to 10+ years after the tenth anniversary", () => {
    expect(experienceLabel(new Date("2028-05-06"))).toBe("10+ years");
  });
});

describe("contributionLevels", () => {
  const days = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((count, i) => ({ date: `d${i}`, count, weekday: i % 7 }));

  it("keeps empty days at level 0 and spreads active days over 1 to 4", () => {
    const level = contributionLevels(days);
    expect(level(0)).toBe(0);
    expect(level(1)).toBe(1);
    expect(level(8)).toBe(4);
  });

  it("returns level 0 for every day when there is no activity", () => {
    expect(contributionLevels([{ date: "d", count: 0, weekday: 0 }])(5)).toBe(0);
  });
});

describe("renderReadme", () => {
  it("joins images in a row without whitespace and wraps links", () => {
    const readme = renderReadme([
      [
        { file: "a.svg", alt: "A & B", widthPercent: 50, href: "https://example.com" },
        { file: "b.svg", alt: "B", widthPercent: 50 },
      ],
    ]);
    expect(readme).toContain(
      '<a href="https://example.com"><img src="./assets/a.svg" alt="A &amp; B" width="50%" align="top"></a><img src="./assets/b.svg"',
    );
  });
});

describe("escapeXml", () => {
  it("escapes markup characters", () => {
    expect(escapeXml(`<"&>`)).toBe("&lt;&quot;&amp;&gt;");
  });
});
