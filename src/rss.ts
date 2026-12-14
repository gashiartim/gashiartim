import type { Post } from "./types.ts";

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
};

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&[a-z]+;|&#39;/g, (entity) => ENTITIES[entity] ?? entity)
    .trim();
}

function tagValue(item: string, tag: string): string | undefined {
  const match = item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return match ? decodeEntities(match[1]) : undefined;
}

export function parseRss(xml: string, limit: number): Post[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return items
    .map((item) => ({
      title: tagValue(item, "title"),
      url: tagValue(item, "link"),
      date: tagValue(item, "pubDate"),
    }))
    .filter((item): item is { title: string; url: string; date: string } =>
      Boolean(item.title && item.url && item.date),
    )
    .map((item) => ({ title: item.title, url: item.url, date: new Date(item.date) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, limit);
}

export async function fetchPosts(feedUrl: string, limit: number): Promise<Post[]> {
  const response = await fetch(feedUrl, { headers: { "user-agent": "profile-readme-generator" } });
  if (!response.ok) {
    throw new Error(`RSS request failed: ${response.status}`);
  }
  return parseRss(await response.text(), limit);
}
