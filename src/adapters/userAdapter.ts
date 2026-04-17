import type { User } from '../types/types';
import type { ProfileResponse } from '../services/api.service';

export class UserAdapter {
  static fromApi(profile: ProfileResponse): User {
    return {
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      name: profile.name,
      publicRepos: profile.publicRepos,
      htmlUrl: profile.profileUrl,
    };
  }
}