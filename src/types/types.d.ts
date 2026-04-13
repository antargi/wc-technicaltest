export interface GithubUserApi {
  avatar_url: string;
  bio: string | null;
  name: string | null;
  public_repos: number;
  html_url: string;
}

export interface User {
  username: string;
  avatarUrl: string;
  bio: string | null;
  name: string | null;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}


export interface Metrics {
  totalStars: number;
  followersToReposRatio: number | null;
  lastPushDaysAgo: number | null;
  popularityLabel: string;
  balanceLabel: string;
  activityLabel: string;
}

export type MetricsCardStatus = 'empty' | 'loading' | 'error' | 'success';