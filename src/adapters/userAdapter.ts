import type { User } from '../types/types';

export interface ProfileResponse {
  username: string;
  fullName: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  profileUrl: string;
}

export class UserAdapter {
  static convert(user: ProfileResponse): User {
    return {
      username: user.username,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      name: user.fullName,
      publicRepos: user.publicRepos,
      followers: user.followers,
      htmlUrl: user.profileUrl,
    };
  }
}
