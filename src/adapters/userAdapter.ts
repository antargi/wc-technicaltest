import type { ProfileApiResponse, User } from '../types/types';

export class UserAdapter {
  static convert(user: ProfileApiResponse): User {
    return {
      username: user.username,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      name: user.name,
      publicRepos: user.publicRepos,
      followers: user.followers,
      htmlUrl: user.profileUrl,
    };
  }
}
