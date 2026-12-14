import { describe, expect, it } from "vitest";
import { parseRss } from "../src/rss.ts";

const feed = `<?xml version="1.0"?><rss><channel><title>Blog</title>
<item><title>Older &amp; wiser</title><link>https://example.com/older</link><pubDate>Mon, 05 Jan 2026 00:00:00 GMT</pubDate></item>
<item><title><![CDATA[It Doesn&apos;t Replace Judgment]]></title><link>https://example.com/newer</link><pubDate>Tue, 09 Jun 2026 00:00:00 GMT</pubDate></item>
<item><title>No date</title><link>https://example.com/broken</link></item>
</channel></rss>`;

describe("parseRss", () => {
  it("returns posts newest first with decoded titles", () => {
    expect(parseRss(feed, 5)).toEqual([
      { title: "It Doesn't Replace Judgment", url: "https://example.com/newer", date: new Date("2026-06-09T00:00:00Z") },
      { title: "Older & wiser", url: "https://example.com/older", date: new Date("2026-01-05T00:00:00Z") },
    ]);
  });

  it("respects the limit", () => {
    expect(parseRss(feed, 1)).toHaveLength(1);
  });

  it("returns nothing for a feed without items", () => {
    expect(parseRss("<rss><channel></channel></rss>", 3)).toEqual([]);
  });
});
