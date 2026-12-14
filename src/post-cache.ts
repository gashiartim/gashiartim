import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Post } from "./types.ts";

interface StoredPost {
  title: string;
  url: string;
  date: string;
}

export function serializePosts(posts: Post[]): string {
  const stored: StoredPost[] = posts.map((post) => ({ ...post, date: post.date.toISOString() }));
  return `${JSON.stringify(stored, null, 2)}\n`;
}

export function deserializePosts(json: string): Post[] {
  return (JSON.parse(json) as StoredPost[]).map((post) => ({ ...post, date: new Date(post.date) }));
}

export async function postsWithFallback(cachePath: string, fetchLatest: () => Promise<Post[]>): Promise<Post[]> {
  try {
    const posts = await fetchLatest();
    mkdirSync(dirname(cachePath), { recursive: true });
    writeFileSync(cachePath, serializePosts(posts));
    return posts;
  } catch (error) {
    if (!existsSync(cachePath)) throw error;
    console.warn(`Using cached posts: ${(error as Error).message}`);
    return deserializePosts(readFileSync(cachePath, "utf8"));
  }
}
