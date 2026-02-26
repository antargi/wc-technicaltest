// Response from Backend BFF /profiles/:username
export interface GithubUserApi {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  publicRepos: number;
  followers: number;
  profileUrl: string;

}

export interface GithubUserMetricsApi {
  totalStars: number;
  followersToReposRatio: number;
  lastPushDaysAgo: number;
}

export interface GithubUserWithMetricsApi extends GithubUserApi {
  metrics: GithubUserMetricsApi;
}


// Internal User model
export interface User {
  fullName: string;
  name: string;
  avatarUrl: string;
  bio: string;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}

export interface UserWithMetrics extends User {
  metrics: {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number;
  }
}