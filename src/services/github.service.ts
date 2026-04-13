import type { ProfileResponse } from '../adapters/userAdapter';
import type { MetricsResponse } from '../adapters/metricsAdapter';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

async function parseResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        switch (response.status) {
            case 404:
                throw new Error('GitHub user not found');
            case 429:
                throw new Error('Too many requests. Please try again in a moment');
            case 503:
                throw new Error('Service temporarily unavailable');
            default:
                throw new Error('Unexpected error while fetching data');
        }
    }

    return (await response.json()) as T;
}

export async function fetchProfile(
    username: string,
    signal?: AbortSignal,
): Promise<ProfileResponse> {
    const response = await fetch(
        `${API_BASE_URL}/profiles/${encodeURIComponent(username)}`,
        { signal },
    );

    return parseResponse<ProfileResponse>(response);
}

export async function fetchMetrics(
    username: string,
    signal?: AbortSignal,
): Promise<MetricsResponse> {
    const response = await fetch(
        `${API_BASE_URL}/metrics/${encodeURIComponent(username)}`,
        { signal },
    );

    return parseResponse<MetricsResponse>(response);
}