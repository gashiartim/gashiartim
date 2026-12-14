import { Canvas } from "../canvas.ts";
import { experienceLabel } from "../experience.ts";
import { links, profile, type ProfileLink } from "../profile.ts";
import { color, layout } from "../theme.ts";
import { arrowIcon, brandGradient, kicker, type Card, type CardContext } from "./shared.ts";

export async function headerCard({ fonts }: CardContext): Promise<Card> {
  const canvas = new Canvas(layout.width, 260, fonts);
  const { padding } = layout;
  canvas
    .define(brandGradient("name"))
    .define(
      `<radialGradient id="glow" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="${color.primary}" stop-opacity="0.35"/><stop offset="1" stop-color="${color.primary}" stop-opacity="0"/></radialGradient>`,
    )
    .define(
      `<radialGradient id="glow2" cx="0.1" cy="1" r="0.6"><stop offset="0" stop-color="${color.accent}" stop-opacity="0.14"/><stop offset="1" stop-color="${color.accent}" stop-opacity="0"/></radialGradient>`,
    )
    .frame()
    .raw(`<rect x="6" y="6" width="${layout.width - 12}" height="248" rx="${layout.radius}" fill="url(#glow)"/>`)
    .raw(`<rect x="6" y="6" width="${layout.width - 12}" height="248" rx="${layout.radius}" fill="url(#glow2)"/>`);

  kicker(canvas, padding, 66, `${profile.role} · ${profile.location}`);

  const nameStyle = { font: "display", size: 92, fill: color.text } as const;
  const first = `${profile.firstName} `;
  canvas
    .text(padding - 3, 158, first, nameStyle)
    .text(padding - 3 + canvas.measure(first, nameStyle), 158, profile.lastName, {
      ...nameStyle,
      font: "displayItalic",
      fill: "url(#name)",
    })
    .text(padding, 208, profile.tagline, { font: "sans", size: 23, fill: color.textMuted });

  return {
    file: "header.svg",
    title: `${profile.firstName} ${profile.lastName}, ${profile.role} in ${profile.location}. ${profile.tagline}`,
    svg: await canvas.render(`${profile.firstName} ${profile.lastName}`),
  };
}

export async function linkCard({ fonts }: CardContext, link: ProfileLink, index: number): Promise<Card> {
  const canvas = new Canvas(layout.width / 4, 72, fonts);
  canvas
    .frame(color.surface)
    .text(28, 43, link.label.toUpperCase(), { font: "sansBold", size: 16, fill: color.text, letterSpacing: 2 })
    .raw(arrowIcon(canvas.width - 44, 30, 11, color.accent));
  return {
    file: `link-${index + 1}.svg`,
    title: link.label,
    svg: await canvas.render(link.label),
  };
}

export async function linkCards(context: CardContext): Promise<Card[]> {
  return Promise.all(links.map((link, index) => linkCard(context, link, index)));
}

export async function introCard({ fonts, now }: CardContext): Promise<Card> {
  const { padding } = layout;
  const bodyStyle = { font: "display", size: 30, fill: color.text } as const;
  const measuring = new Canvas(layout.width, 0, fonts);
  const lines = measuring.wrap(profile.intro, bodyStyle, layout.width - padding * 2);
  const lineHeight = 38;
  const height = 92 + lines.length * lineHeight + 58;

  const canvas = new Canvas(layout.width, height, fonts).frame();
  kicker(canvas, padding, 62, "About");
  lines.forEach((line, i) => canvas.text(padding, 108 + i * lineHeight, line, bodyStyle));

  const facts = [`${experienceLabel(now)} of experience`, ...profile.highlights];
  const factStyle = { font: "sansBold", size: 15, fill: color.textDim, letterSpacing: 1.6 } as const;
  let x = padding;
  const y = height - 42;
  facts.forEach((fact, i) => {
    if (i > 0) {
      canvas.raw(`<circle cx="${x + 9}" cy="${y - 5}" r="2.5" fill="${color.accent}"/>`);
      x += 24;
    }
    const label = fact.toUpperCase();
    canvas.text(x, y, label, factStyle);
    x += canvas.measure(label, factStyle) + 6;
  });

  return {
    file: "intro.svg",
    title: `${profile.intro} ${facts.map((fact) => fact[0].toUpperCase() + fact.slice(1)).join(". ")}.`,
    svg: await canvas.render("About"),
  };
}

export async function footerCard({ fonts }: CardContext): Promise<Card> {
  const { padding } = layout;
  const canvas = new Canvas(layout.width, 150, fonts).define(brandGradient("footer")).frame();
  const style = { font: "display", size: 48, fill: color.text } as const;
  const lead = `${profile.footer.lead} `;
  canvas
    .text(padding, 92, lead, style)
    .text(padding + canvas.measure(lead, style), 92, profile.footer.emphasis, {
      ...style,
      font: "displayItalic",
      fill: "url(#footer)",
    })
    .text(layout.width - padding - 30, 86, "artimgashi.dev", {
      font: "sansBold",
      size: 17,
      fill: color.textMuted,
      anchor: "end",
      letterSpacing: 1,
    })
    .raw(arrowIcon(layout.width - padding - 18, 74, 11, color.accent));
  return {
    file: "footer.svg",
    title: `${profile.footer.lead} ${profile.footer.emphasis} artimgashi.dev`,
    svg: await canvas.render("Open for new projects"),
  };
}
