import type { Metrics } from '../types/types';

export interface RawMetrics {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number | null;
}

export interface MetricsResponse {
    username: string;
    metrics: RawMetrics;
}

function getPopularityLabel(totalStars: number): string {
    if (totalStars >= 100) return 'High popularity';
    if (totalStars >= 10) return 'Medium popularity';
    return 'Low popularity';
}

function getBalanceLabel(ratio: number | null): string {
    if (ratio === null) return 'No public repositories yet';
    if (ratio < 1) return 'More published work than followers';
    if (ratio <= 3) return 'Balanced followers and public work';
    return 'Strong audience compared to published work';
}

function getActivityLabel(daysSinceLastActivity: number | null): string {
    if (daysSinceLastActivity === null) return 'No recent public activity found';
    if (daysSinceLastActivity <= 30) return 'Recently active';
    if (daysSinceLastActivity <= 90) return 'Moderately recent activity';
    return 'Low recent activity';
}

export class MetricsAdapter {
    static convert(response: MetricsResponse): Metrics {
        const totalStars = response.metrics.totalStars;

        const followersToReposRatio = Number(
            response.metrics.followersToReposRatio.toFixed(2),
        );

        const lastPushDaysAgo = response.metrics.lastPushDaysAgo;

        return {
            totalStars,
            followersToReposRatio,
            lastPushDaysAgo,
            popularityLabel: getPopularityLabel(totalStars),
            balanceLabel: getBalanceLabel(followersToReposRatio),
            activityLabel: getActivityLabel(lastPushDaysAgo),
        };
    }
}