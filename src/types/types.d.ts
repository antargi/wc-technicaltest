export interface User {
  username: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  publicRepos: string;
  followers: string;
  profileUrl: string;
  email: string;
}

export interface UserMetrics {
  username: string;
  metrics: {
    totalStars: number;
    lastPushDaysAgo: string;
    followersToReposRatio: number;
  };
}