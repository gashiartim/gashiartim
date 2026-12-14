import type { ContributionDay, GithubSnapshot } from "./types.ts";

const GRAPHQL_URL = "https://api.github.com/graphql";

const SNAPSHOT_QUERY = `
query ($login: String!, $mergedQuery: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      nodes { name stargazerCount description }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
  }
  search(query: $mergedQuery, type: ISSUE, first: 1) { issueCount }
}`;

export interface SnapshotResponse {
  user: {
    followers: { totalCount: number };
    repositories: {
      nodes: { name: string; stargazerCount: number; description: string | null }[];
    };
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: {
          contributionDays: { date: string; contributionCount: number; weekday: number }[];
        }[];
      };
    };
  };
  search: { issueCount: number };
}

export function toSnapshot(response: SnapshotResponse): GithubSnapshot {
  const { user, search } = response;
  const repositories = Object.fromEntries(
    user.repositories.nodes.map((repo) => [
      repo.name,
      { stars: repo.stargazerCount, description: repo.description ?? "" },
    ]),
  );
  const calendar = user.contributionsCollection.contributionCalendar;
  const weeks: ContributionDay[][] = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      weekday: day.weekday,
    })),
  );

  return {
    followers: user.followers.totalCount,
    stars: user.repositories.nodes.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    mergedPullRequests: search.issueCount,
    contributions: calendar.totalContributions,
    weeks,
    repositories,
  };
}

export async function fetchGithubSnapshot(login: string, token: string): Promise<GithubSnapshot> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      authorization: `bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "profile-readme-generator",
    },
    body: JSON.stringify({
      query: SNAPSHOT_QUERY,
      variables: { login, mergedQuery: `author:${login} is:pr is:merged is:public` },
    }),
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: ${response.status}`);
  }
  const body = (await response.json()) as { data?: SnapshotResponse; errors?: unknown };
  if (!body.data) {
    throw new Error(`GitHub GraphQL returned errors: ${JSON.stringify(body.errors)}`);
  }
  return toSnapshot(body.data);
}
