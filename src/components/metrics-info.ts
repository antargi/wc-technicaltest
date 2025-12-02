import type { UserMetrics } from '../types/types';

export class MetricsInfo extends HTMLElement {
    metrics?: UserMetrics | null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    set data(metrics: UserMetrics | undefined) {
        this.metrics = metrics;
        this.render();
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Hace 1 día';
        if (diffDays < 30) return `Hace ${diffDays} días`;

        const diffMonths = Math.floor(diffDays / 30);
        if (diffMonths === 1) return 'Hace 1 mes';
        if (diffMonths < 12) return `Hace ${diffMonths} meses`;

        const diffYears = Math.floor(diffMonths / 12);
        return diffYears === 1 ? 'Hace 1 año' : `Hace ${diffYears} años`;
    }

    render() {
        if (!this.shadowRoot || !this.metrics) {
            this.shadowRoot!.innerHTML = '';
            return;
        }

        const { totalStars, lastPushDaysAgo, followersToReposRatio } = this.metrics.metrics;

        this.shadowRoot.innerHTML = `
      <style>
        .metrics-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          width: 100%;
        }

        .metric-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem;
          background: var(--color-accent-light, #f5f5f5);
          border-radius: 0.5rem;
        }

        .metric-label {
          font-weight: 500;
          color: var(--color-accent-dark, #333);
        }

        .metric-value {
          font-weight: 600;
          color: var(--color-accent, #007bff);
        }
      </style>
      <div class="metrics-container">
        <div class="metric-item">
          <span class="metric-label">⭐ Total de estrellas:</span>
          <span class="metric-value">${totalStars}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">📅 Último push:</span>
          <span class="metric-value">${this.formatDate(lastPushDaysAgo)}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">📊 Ratio seguidores/repos:</span>
          <span class="metric-value">${followersToReposRatio.toFixed(2)}</span>
        </div>
      </div>
    `;
    }
}

customElements.define('metrics-info', MetricsInfo);
