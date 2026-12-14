export interface ContributionDay {
  date: string;
  count: number;
  weekday: number;
}

export interface RepositorySummary {
  stars: number;
  description: string;
}

export interface GithubSnapshot {
  followers: number;
  stars: number;
  mergedPullRequests: number;
  contributions: number;
  weeks: ContributionDay[][];
  repositories: Record<string, RepositorySummary>;
}

export interface Post {
  title: string;
  url: string;
  date: Date;
}
