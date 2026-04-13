import type { Metrics, MetricsCardStatus } from '../types/types';

export class MetricsCard extends HTMLElement {
    private cardStatus: MetricsCardStatus = 'empty';
    private metrics: Metrics | null = null;
    private errorMessage = '';

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    set status(value: MetricsCardStatus) {
        this.cardStatus = value;
        this.render();
    }

    set data(value: Metrics | null) {
        this.metrics = value;
        this.render();
    }

    set error(value: string) {
        this.errorMessage = value;
        this.render();
    }

    private formatNumber(value: number): string {
        return new Intl.NumberFormat().format(value);
    }

    private formatRatio(value: number | null): string {
        return value === null ? 'N/A' : value.toFixed(2);
    }

    private formatLastActivity(dateString: string | null): string {
        if (!dateString) return 'No activity date available';

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return 'Invalid activity date';
        }

        return date.toLocaleDateString();
    }

    private renderContent(): string {
        if (this.cardStatus === 'empty') {
            return `
        <div class="state state-empty">
          <h3>Métricas del perfil.</h3>
          <p>Busca un usuario de GitHub para revisar su popularidad, seguidores, trabajo público y su actividad reciente.</p>
        </div>
      `;
        }

        if (this.cardStatus === 'loading') {
            return `
        <div class="state state-loading">
          <h3>Cargando métricas....</h3>
          <p>Estamos obteniendo la popularidad, seguidores y la actividad reciente.</p>
        </div>
      `;
        }

        if (this.cardStatus === 'error') {
            return `
        <div class="state state-error">
          <h3>No se pudieron cargar las métricas.</h3>
          <p>${this.errorMessage || 'Unexpected error'}</p>
        </div>
      `;
        }

        if (!this.metrics) {
            return `
        <div class="state state-error">
          <h3>No se pudieron cargar las métricas.</h3>
          <p>Los datos de métricas no están disponibles.</p>
        </div>
      `;
        }

        return `
       <div class="card-content">
        <div class="header">
          <h3>Métricas del perfil.</h3>
          <p>Indicadores para evaluar la relevancia del perfil.</p>
        </div>

        <div class="metrics-grid">
          <section class="metric-box">
            <span class="metric-label">Popularidad</span>
            <strong class="metric-value">${this.formatNumber(this.metrics.totalStars)}</strong>
            <span class="metric-detail">${this.metrics.popularityLabel}</span>
            <small>Total de estrellas en los repositorios públicos</small>
          </section>

          <section class="metric-box">
            <span class="metric-label">Seguidores / repos</span>
            <strong class="metric-value">${this.formatRatio(this.metrics.followersToReposRatio)}</strong>
            <span class="metric-detail">${this.metrics.balanceLabel}</span>
            <small>Mide la audiencia frente al trabajo público publicado.</small>
          </section>

          <section class="metric-box metric-box-wide">
            <span class="metric-label">Actividad reciente</span>
            <strong class="metric-value">
              ${this.metrics.lastPushDaysAgo === null
                ? 'N/A'
                : `${this.metrics.lastPushDaysAgo} días`
            }
            </strong>
            <span class="metric-detail">${this.metrics.activityLabel}</span>
            <small>Días desde el push más reciente en los repositorios públicos.</small>
          </section>
        </div>
      </div>
    `;
    }

    private render() {
        if (!this.shadowRoot) return;

        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }

        .card {
          background: #f5f7fb;
          color: #10203a;
          border-radius: 1.25rem;
          padding: 1.5rem;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.14);
          min-height: 100%;
          box-sizing: border-box;
        }

        .header h3,
        .state h3 {
          margin: 0 0 0.5rem;
          color: #2563eb;
          font-size: 1.8rem;
        }

        .header p,
        .state p {
          margin: 0;
          color: #475569;
          line-height: 1.5;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .metric-box {
          background: white;
          border-radius: 1rem;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          border: 1px solid rgba(37, 99, 235, 0.15);
        }

        .metric-box-wide {
          grid-column: 1 / -1;
        }

        .metric-label {
          font-size: 0.9rem;
          font-weight: 700;
          color: #475569;
        }

        .metric-value {
          font-size: 2rem;
          color: #1d4ed8;
        }

        .metric-detail {
          font-weight: 600;
          color: #0f172a;
        }

        small {
          color: #64748b;
          line-height: 1.45;
        }

        .state {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0.6rem;
          min-height: 16rem;
        }

        .state-loading,
        .state-empty,
        .state-error {
          text-align: left;
        }

        @media (max-width: 640px) {
          .card {
            padding: 1.2rem;
          }

          .metrics-grid {
            grid-template-columns: 1fr;
          }

          .metric-box-wide {
            grid-column: auto;
          }

          .metric-value {
            font-size: 1.7rem;
          }
        }
      </style>

      <article class="card" aria-live="polite">
        ${this.renderContent()}
      </article>
    `;
    }
}

if (!customElements.get('metrics-card')) {
    customElements.define('metrics-card', MetricsCard);
}