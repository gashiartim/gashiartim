import { describe, expect, it } from "vitest";
import { toSnapshot, type SnapshotResponse } from "../src/github.ts";

const response: SnapshotResponse = {
  user: {
    followers: { totalCount: 24 },
    repositories: {
      nodes: [
        { name: "pebble", stargazerCount: 11, description: "Menu-bar tool" },
        { name: "minipad", stargazerCount: 7, description: null },
      ],
    },
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: 9,
        weeks: [
          {
            contributionDays: [
              { date: "2026-01-04", contributionCount: 4, weekday: 0 },
              { date: "2026-01-05", contributionCount: 5, weekday: 1 },
            ],
          },
        ],
      },
    },
  },
  search: { issueCount: 13 },
};

describe("toSnapshot", () => {
  it("sums stars over owned repositories", () => {
    expect(toSnapshot(response).stars).toBe(18);
  });

  it("maps counts and contribution days", () => {
    const snapshot = toSnapshot(response);
    expect(snapshot.followers).toBe(24);
    expect(snapshot.mergedPullRequests).toBe(13);
    expect(snapshot.contributions).toBe(9);
    expect(snapshot.weeks).toEqual([
      [
        { date: "2026-01-04", count: 4, weekday: 0 },
        { date: "2026-01-05", count: 5, weekday: 1 },
      ],
    ]);
  });

  it("indexes repositories by name with empty descriptions as blank", () => {
    expect(toSnapshot(response).repositories.minipad).toEqual({ stars: 7, description: "" });
  });
});
