import { API_BASE_URL } from '../config';
import type { MetricsResponse } from '../types/types';

export interface ProfileResponse {
  username: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  profileUrl: string;
}

export class ApiService {
  static async getProfile(
    username: string,
    signal?: AbortSignal,
  ): Promise<ProfileResponse> {
    const res = await fetch(`${API_BASE_URL}/profiles/${username}`, { signal });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || `Error ${res.status}`);
    }

    return res.json();
  }

  static async getMetrics(
    username: string,
    signal?: AbortSignal,
  ): Promise<MetricsResponse> {
    const res = await fetch(`${API_BASE_URL}/metrics/${username}`, { signal });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || `Error ${res.status}`);
    }

    return res.json();
  }
}