import './app-card';
import { ApiService } from '../services/api.service';
import type { MetricsResponse } from '../types/types';

export class MetricsCard extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private metricsData: MetricsResponse | null = null;
  private errorMessage = '';
  private controller?: AbortController;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set username(value: string) {
    if (!value) {
      this.state = 'idle';
      this.render();
      return;
    }
    this.fetchMetrics(value);
  }

  private async fetchMetrics(username: string) {
    this.controller?.abort();
    this.controller = new AbortController();
    this.state = 'loading';
    this.render();

    try {
      this.metricsData = await ApiService.getMetrics(username, this.controller.signal);
      this.state = 'success';
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      this.state = 'error';
      this.errorMessage = err instanceof Error ? err.message : 'Error desconocido';
    }

    this.render();
  }

  render() {
    if (!this.shadowRoot) return;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          padding: 0.5rem 0;
        }

        .metric {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
        }

        .metric-icon {
          font-size: 1.4rem;
        }

        .metric-value {
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--color-accent, #3b82f6);
        }

        .metric-label {
          font-size: 0.7rem;
          color: var(--color-light, #94a3b8);
          text-align: center;
          line-height: 1.2;
        }

        .loading, .error {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem;
          font-size: 0.9rem;
          color: var(--color-light, #94a3b8);
        }

        .spinner {
          border: 3px solid rgba(255,255,255,0.1);
          border-left-color: var(--color-accent, #3b82f6);
          border-radius: 50%;
          width: 1.5rem;
          height: 1.5rem;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .error {
          color: #fca5a5;
        }

        @media screen and (max-width: 27rem) {
          .metrics-grid {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }

          .metric {
            flex-direction: row;
            justify-content: center;
            gap: 0.5rem;
          }
        }
      </style>
      ${this.renderContent()}
    `;
  }

  private renderContent(): string {
    switch (this.state) {
      case 'loading':
        return `
          <app-card title="Métricas">
            <div slot="content" class="loading">
              <div class="spinner"></div>
              Calculando métricas...
            </div>
          </app-card>`;

      case 'error':
        return `
          <app-card title="Métricas">
            <div slot="content" class="error">
              <span>⚠️</span>
              <span>${this.errorMessage}</span>
            </div>
          </app-card>`;

      case 'success':
        if (!this.metricsData) return '';
        const { totalStars, followersToReposRatio, lastPushDaysAgo } = this.metricsData.metrics;
        const daysText = lastPushDaysAgo !== null ? `${lastPushDaysAgo}d` : 'N/A';

        return `
          <app-card title="Métricas">
            <div slot="content" class="metrics-grid">
              <div class="metric">
                <span class="metric-icon" aria-hidden="true">⭐</span>
                <span class="metric-value">${totalStars.toLocaleString()}</span>
                <span class="metric-label">Estrellas totales</span>
              </div>
              <div class="metric">
                <span class="metric-icon" aria-hidden="true">📊</span>
                <span class="metric-value">${followersToReposRatio}</span>
                <span class="metric-label">Seguidores / Repos</span>
              </div>
              <div class="metric">
                <span class="metric-icon" aria-hidden="true">🕐</span>
                <span class="metric-value">${daysText}</span>
                <span class="metric-label">Último push</span>
              </div>
            </div>
          </app-card>`;

      default:
        return '';
    }
  }
}

if (!customElements.get('metrics-card')) {
  customElements.define('metrics-card', MetricsCard);
}