import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { postsWithFallback, serializePosts } from "../src/post-cache.ts";

const post = { title: "Hello", url: "https://example.com/hello", date: new Date("2026-06-09T00:00:00Z") };

function cachePath(): string {
  return join(mkdtempSync(join(tmpdir(), "posts-")), "data", "posts.json");
}

describe("postsWithFallback", () => {
  it("stores fresh posts in the cache", async () => {
    const path = cachePath();
    expect(await postsWithFallback(path, async () => [post])).toEqual([post]);
    expect(readFileSync(path, "utf8")).toBe(serializePosts([post]));
  });

  it("returns cached posts when the feed fails", async () => {
    const path = cachePath();
    await postsWithFallback(path, async () => [post]);
    const failing = async () => {
      throw new Error("RSS request failed: 403");
    };
    expect(await postsWithFallback(path, failing)).toEqual([post]);
  });

  it("fails when the feed fails and there is no cache", async () => {
    const failing = async () => {
      throw new Error("RSS request failed: 403");
    };
    await expect(postsWithFallback(cachePath(), failing)).rejects.toThrow("403");
  });

  it("reads a cache written by an earlier run", async () => {
    const path = cachePath();
    await postsWithFallback(path, async () => [post]);
    writeFileSync(path, serializePosts([{ ...post, title: "Cached" }]));
    const failing = async (): Promise<never> => {
      throw new Error("down");
    };
    expect((await postsWithFallback(path, failing))[0].title).toBe("Cached");
  });
});
