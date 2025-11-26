import type { GithubUserAPI, User } from "../types/types";


export class UserAdapter {
  static convert(user: GithubUserAPI): User {
    console.log('UserAdapter - convirtiendo datos:', user);
    
    const convertedUser = {
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      name: user.name,
      publicRepos: user.publicRepos,
      htmlUrl: user.profileUrl,
    };
    
    console.log('UserAdapter - datos convertidos:', convertedUser);
    return convertedUser;
  }
}