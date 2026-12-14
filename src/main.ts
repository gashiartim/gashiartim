import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cityCard } from "./cards/contributions.ts";
import { footerCard, headerCard, introCard, linkCards } from "./cards/identity.ts";
import type { Card, CardContext } from "./cards/shared.ts";
import {
  certificationCard,
  postCards,
  projectCards,
  sectionCard,
  stackCard,
  statsCard,
} from "./cards/work.ts";
import { FontBook } from "./fonts.ts";
import { fetchGithubSnapshot } from "./github.ts";
import { certification, links, profile } from "./profile.ts";
import { ASSET_DIRECTORY, renderReadme, type ReadmeImage } from "./readme.ts";
import { postsWithFallback } from "./post-cache.ts";
import { fetchPosts } from "./rss.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const POST_LIMIT = 3;
const POST_CACHE = join(ROOT, "data", "posts.json");

function requireToken(): string {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN to read GitHub stats");
  return token;
}

function full(card: Card, href?: string): ReadmeImage {
  return { file: card.file, alt: card.title, widthPercent: 100, href };
}

function writeAssets(cards: Card[]): void {
  const directory = join(ROOT, ASSET_DIRECTORY);
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  for (const card of cards) writeFileSync(join(directory, card.file), card.svg);
}

async function main(): Promise<void> {
  const [snapshot, posts] = await Promise.all([
    fetchGithubSnapshot(profile.login, requireToken()),
    postsWithFallback(POST_CACHE, () => fetchPosts(profile.feedUrl, POST_LIMIT)),
  ]);
  const context: CardContext = { fonts: new FontBook(join(ROOT, "fonts")), now: new Date() };

  const [header, linkRow, intro, stats, city, workSection, projects, stack, cert, writingSection, postRow, footer] =
    await Promise.all([
      headerCard(context),
      linkCards(context),
      introCard(context),
      statsCard(context, snapshot),
      cityCard(context, snapshot),
      sectionCard(context, 1, "Selected work", "section-work.svg"),
      projectCards(context, snapshot),
      stackCard(context),
      certificationCard(context),
      sectionCard(context, 2, "Writing", "section-writing.svg"),
      postCards(context, posts),
      footerCard(context),
    ]);

  const projectRows: ReadmeImage[][] = [];
  for (let i = 0; i < projects.length; i += 2) {
    projectRows.push(
      projects.slice(i, i + 2).map((card) => ({ file: card.file, alt: card.title, widthPercent: 50, href: card.url })),
    );
  }

  const rows: ReadmeImage[][] = [
    [full(header, links[0].url)],
    linkRow.map((card, i) => ({ file: card.file, alt: card.title, widthPercent: 25, href: links[i].url })),
    [full(intro)],
    [full(stats)],
    [full(city)],
    [full(workSection)],
    ...projectRows,
    [full(stack)],
    [full(cert, certification.url)],
    [full(writingSection)],
    ...postRow.map((card) => [full(card, card.url)]),
    [full(footer, links[0].url)],
  ];

  writeAssets([
    header,
    ...linkRow,
    intro,
    stats,
    city,
    workSection,
    ...projects,
    stack,
    cert,
    writingSection,
    ...postRow,
    footer,
  ]);
  writeFileSync(join(ROOT, "README.md"), renderReadme(rows));
  console.log(`Wrote README.md and ${readdirSync(join(ROOT, ASSET_DIRECTORY)).length} cards`);
}

await main();
