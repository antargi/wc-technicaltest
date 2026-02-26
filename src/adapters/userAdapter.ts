import type { GithubUserWithMetricsApi, UserWithMetrics } from '../types/types';

export class UserAdapter {
  static convert(user: GithubUserWithMetricsApi): UserWithMetrics {
    return {
      avatarUrl: user.avatar,
      bio: user.bio,
      name: user.fullName,
      publicRepos: user.publicRepos,
      htmlUrl: user.profileUrl,
      followers: user.followers,
      username: user.username,
      metrics: user.metrics
    };
  }
}
