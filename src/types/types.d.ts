export interface ProfileApiResponse {
  username: string;
  avatarUrl: string;
  bio: string | null;
  name: string | null;
  publicRepos: number;
  followers: number;
  profileUrl: string;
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

export interface MetricsApiResponse {
  username: string;
  metrics: {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number | null;
    topLanguage: string | null;
  };
}
