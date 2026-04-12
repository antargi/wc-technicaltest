import type { User } from '../types/types';

interface ProfileResponse {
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
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      name: user.fullName,
      publicRepos: user.publicRepos,
      htmlUrl: user.profileUrl,
    };
  }
}
