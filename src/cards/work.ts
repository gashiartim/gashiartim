import { Canvas } from "../canvas.ts";
import { certification, featuredProjects, stack, type FeaturedProject } from "../profile.ts";
import { color, layout } from "../theme.ts";
import type { GithubSnapshot, Post } from "../types.ts";
import { arrowIcon, formatCount, kicker, monthYear, type Card, type CardContext } from "./shared.ts";

export async function statsCard({ fonts }: CardContext, snapshot: GithubSnapshot): Promise<Card> {
  const { padding } = layout;
  const canvas = new Canvas(layout.width, 176, fonts).frame();
  kicker(canvas, padding, 58, "On GitHub · updated daily");
  const stats = [
    { value: snapshot.contributions, label: "Contributions, 12 mo" },
    { value: snapshot.mergedPullRequests, label: "Merged PRs" },
    { value: snapshot.stars, label: "Stars earned" },
    { value: snapshot.followers, label: "Followers" },
  ];
  const column = (layout.width - padding * 2) / stats.length;
  stats.forEach((stat, i) => {
    const x = padding + i * column;
    if (i > 0) {
      canvas.raw(`<line x1="${x - 18}" y1="86" x2="${x - 18}" y2="144" stroke="${color.border}"/>`);
    }
    canvas
      .text(x, 124, formatCount(stat.value), { font: "display", size: 52, fill: color.text })
      .text(x, 148, stat.label.toUpperCase(), { font: "sansBold", size: 12, fill: color.textDim, letterSpacing: 1.6 });
  });
  return {
    file: "stats.svg",
    title: `On GitHub: ${stats.map((stat) => `${formatCount(stat.value)} ${stat.label.toLowerCase()}`).join(", ")}`,
    svg: await canvas.render("GitHub stats"),
  };
}

export async function sectionCard({ fonts }: CardContext, index: number, title: string, file: string): Promise<Card> {
  const { padding } = layout;
  const canvas = new Canvas(layout.width, 96, fonts);
  const number = String(index).padStart(2, "0");
  const numberStyle = { font: "sansBold", size: 14, fill: color.accent, letterSpacing: 2 } as const;
  const titleStyle = { font: "display", size: 40, fill: color.text } as const;
  canvas.text(padding, 62, number, numberStyle);
  const titleX = padding + canvas.measure(number, numberStyle) + 18;
  canvas.text(titleX, 64, title, titleStyle);
  const lineStart = titleX + canvas.measure(title, titleStyle) + 24;
  canvas.raw(
    `<line x1="${lineStart}" y1="52" x2="${layout.width - padding}" y2="52" stroke="${color.border}"/>`,
  );
  return { file, title, svg: await canvas.render(title) };
}

function projectDetails(project: FeaturedProject, snapshot: GithubSnapshot) {
  if (project.kind === "case-study") {
    return {
      kicker: `Case study · ${project.client}`,
      description: project.description,
      url: project.url,
    };
  }
  if (project.kind === "plugin") {
    return { kicker: project.marketplace, description: project.description, url: project.url };
  }
  const repository = snapshot.repositories[project.repository];
  const stars = repository?.stars ?? 0;
  return {
    kicker: `Open source · ★ ${formatCount(stars)}`,
    description: repository?.description ?? "",
    url: `https://github.com/gashiartim/${project.repository}`,
  };
}

export async function projectCard(
  { fonts }: CardContext,
  project: FeaturedProject,
  snapshot: GithubSnapshot,
  index: number,
): Promise<Card & { url: string }> {
  const width = layout.width / 2;
  const padding = 34;
  const canvas = new Canvas(width, 236, fonts).frame();
  const details = projectDetails(project, snapshot);
  const kickerLabel = details.kicker.replace("★ ", "");
  const kickerStyle = { font: "sansBold", size: 13, fill: color.accent, letterSpacing: 2.4 } as const;
  if (project.kind === "open-source") {
    const prefix = kickerLabel.slice(0, kickerLabel.lastIndexOf(" ") + 1).toUpperCase();
    const prefixWidth = canvas.measure(prefix, kickerStyle);
    canvas
      .text(padding, 52, prefix, kickerStyle)
      .raw(starIcon(padding + prefixWidth + 2, 41, 12, color.accent))
      .text(padding + prefixWidth + 18, 52, kickerLabel.slice(kickerLabel.lastIndexOf(" ") + 1), kickerStyle);
  } else {
    kicker(canvas, padding, 52, kickerLabel);
  }
  canvas
    .raw(arrowIcon(width - padding - 12, 40, 12, color.textDim))
    .text(padding, 100, project.title, { font: "display", size: 38, fill: color.text });

  const descriptionStyle = { font: "sans", size: 18, fill: color.textMuted } as const;
  canvas
    .wrap(details.description, descriptionStyle, width - padding * 2, 3)
    .forEach((line, i) => canvas.text(padding, 134 + i * 23, line, descriptionStyle));

  canvas.text(padding, 208, project.tags.join("  ·  ").toUpperCase(), {
    font: "sansBold",
    size: 12,
    fill: color.textDim,
    letterSpacing: 1.6,
  });

  return {
    file: `project-${index + 1}.svg`,
    title: `${details.kicker.replace("★", "stars:")}. ${project.title}: ${details.description}`,
    url: details.url,
    svg: await canvas.render(project.title),
  };
}

function starIcon(x: number, y: number, size: number, fill: string): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? size / 2 : size / 4.6;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return `${(x + size / 2 + radius * Math.cos(angle)).toFixed(1)},${(y + size / 2 + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `<polygon points="${points.join(" ")}" fill="${fill}"/>`;
}

export async function projectCards(context: CardContext, snapshot: GithubSnapshot) {
  return Promise.all(featuredProjects.map((project, i) => projectCard(context, project, snapshot, i)));
}

export async function stackCard({ fonts }: CardContext): Promise<Card> {
  const { padding } = layout;
  const pillStyle = { font: "sans", size: 18, fill: color.text } as const;
  const groupStyle = { font: "sansBold", size: 12, fill: color.textDim, letterSpacing: 2 } as const;
  const rowHeight = 56;
  const canvas = new Canvas(layout.width, 64 + stack.length * rowHeight + 20, fonts).frame();
  kicker(canvas, padding, 56, "Stack");
  stack.forEach((row, rowIndex) => {
    const y = 84 + rowIndex * rowHeight;
    canvas.text(padding, y + 25, row.group.toUpperCase(), groupStyle);
    let x = padding + 120;
    row.items.forEach((item) => {
      const width = canvas.measure(item, pillStyle) + 32;
      canvas
        .raw(
          `<rect x="${x}" y="${y}" width="${width.toFixed(1)}" height="38" rx="19" fill="${color.elevated}" stroke="${color.border}"/>`,
        )
        .text(x + 16, y + 25, item, pillStyle);
      x += width + 10;
    });
  });
  return {
    file: "stack.svg",
    title: `Stack: ${stack.map((row) => `${row.group}: ${row.items.join(", ")}`).join("; ")}`,
    svg: await canvas.render("Stack"),
  };
}

export async function certificationCard({ fonts }: CardContext): Promise<Card> {
  const { padding } = layout;
  const canvas = new Canvas(layout.width, 138, fonts).frame();
  const badgeX = padding;
  canvas
    .raw(
      `<circle cx="${badgeX + 26}" cy="69" r="26" fill="none" stroke="${color.accent}" stroke-width="1.6"/><path d="M${badgeX + 15} 70l7 7 14-15" fill="none" stroke="${color.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  const textX = badgeX + 76;
  kicker(canvas, textX, 52, `Certification · ${certification.issuer}`);
  canvas
    .text(textX, 90, certification.name, { font: "display", size: 30, fill: color.text })
    .text(textX, 114, `Issued ${monthYear(certification.issued)}`, { font: "sans", size: 16, fill: color.textDim })
    .raw(arrowIcon(layout.width - padding - 12, 63, 12, color.textDim));
  return {
    file: "certification.svg",
    title: `Certification: ${certification.name}, ${certification.issuer}, issued ${monthYear(certification.issued)}`,
    svg: await canvas.render(certification.name),
  };
}

export async function postCard({ fonts }: CardContext, post: Post, index: number): Promise<Card & { url: string }> {
  const { padding } = layout;
  const canvas = new Canvas(layout.width, 92, fonts).frame();
  const date = monthYear(post.date).toUpperCase();
  const dateStyle = { font: "sansBold", size: 13, fill: color.accent, letterSpacing: 2 } as const;
  const titleStyle = { font: "display", size: 27, fill: color.text } as const;
  const titleX = padding + 120;
  canvas
    .text(padding, 54, date, dateStyle)
    .text(titleX, 56, canvas.truncate(post.title, titleStyle, layout.width - titleX - padding - 40), titleStyle)
    .raw(arrowIcon(layout.width - padding - 12, 40, 12, color.textDim));
  return {
    file: `post-${index + 1}.svg`,
    title: `${post.title} (${monthYear(post.date)})`,
    url: post.url,
    svg: await canvas.render(post.title),
  };
}

export async function postCards(context: CardContext, posts: Post[]) {
  return Promise.all(posts.map((post, i) => postCard(context, post, i)));
}
