import type { Metrics } from '../types/types';
import './app-card'
export class MetricsCard extends HTMLElement {
    metrics?: Metrics;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    set data(metrics: Metrics) {
        this.metrics = metrics;
        this.render();
    }

    render() {
        if (!this.shadowRoot || !this.metrics) {
            this.shadowRoot!.innerHTML = '';
            return;
        }

        this.shadowRoot.innerHTML = `
      <style>
        .metrics {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          margin-top: 0.8rem;
          margin-bottom: 0.8rem;

          font-size: 0.8rem;
          color: var(--color-light);
          opacity: 0.85;
        }

      .metric-item {
        background: var(--color-accent-light);
        color: var(--color-accent-dark);
        padding: 0.3rem 0.6rem;
        border-radius: 0.4rem;
        font-weight: 500;
      }
      </style>
      <app-card title="Información de Métricas">

     <div class="metrics" slot="content">
        <div class="metric-item">⭐ Estrellas: ${this.metrics.totalStars}</div>
        <div class="metric-item">📊 Seguidores/Repos: ${this.metrics.followersToReposRatio}</div>
        <div class="metric-item">⏱️ Último push: ${this.metrics.lastPushDaysAgo !== null
              ? `Hace ${this.metrics.lastPushDaysAgo} días`
              : 'Sin actividad'
          }</div>
    </app-card>`;
    }
}

if (!customElements.get('metrics-card')) {
    customElements.define('metrics-card', MetricsCard);
}
