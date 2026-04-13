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
    if (totalStars >= 100) return 'Alta popularidad';
    if (totalStars >= 10) return 'Popularidad media';
    return 'Baja popularidad';
}

function getBalanceLabel(ratio: number | null): string {
    if (ratio === null) return 'Sin repositorios públicos aún';
    if (ratio < 1) return 'Más trabajo publicado que seguidores';
    if (ratio <= 3) return 'Equilibrio entre seguidores y trabajo público';
    return 'Audiencia sólida en comparación con el trabajo publicado';
}

function getActivityLabel(daysSinceLastActivity: number | null): string {
    if (daysSinceLastActivity === null) return 'No se encontró actividad pública reciente';
    if (daysSinceLastActivity <= 30) return 'Activo recientemente';
    if (daysSinceLastActivity <= 90) return 'Actividad moderadamente reciente';
    return 'Baja actividad reciente';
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