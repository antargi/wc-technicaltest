import type { GithubUserApi, User } from '../types/types';

export class UserAdapter {
  static convert(user: GithubUserApi): User {
    return {
      avatarUrl: user.avatar,
      bio: user.bio,
      name: user.fullName,
      publicRepos: user.publicRepos,
      htmlUrl: user.profileUrl,
      followers: user.followers,
      username: user.username,
    };
  }
}
