export interface GithubUserAPI {
    username:    string;
    name:        string;
    avatarUrl:   string;
    bio:         string;
    publicRepos: number;
    followers:   number;
    profileUrl:  string;
}

export interface User {
  avatarUrl: string;
  bio: string | null;
  name: string | null;
  publicRepos: number;
  htmlUrl: string;
}
