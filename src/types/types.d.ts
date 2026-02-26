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

// Internal User model
export interface User {
  username: string;
  name: string;
  avatarUrl: string;
  bio: string;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}
