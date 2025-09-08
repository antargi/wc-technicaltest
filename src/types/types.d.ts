export interface GithubUserApi {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  publicRepos: number;
  followers: number;
  profileUrl: string;
}

export interface User {
  avatarUrl: string;
  bio: string | null;
  name: string | null;
  publicRepos: number;
  htmlUrl: string;
}

export interface GithubUserMetrics {
  username: string,
  metrics: Metrics
}

export interface Metrics{
  totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number | null;
}
