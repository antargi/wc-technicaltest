import './app-card';

export type MetricsCardState = 'empty' | 'loading' | 'error' | 'ready';

export interface MetricsPayload {
  username: string;
  metrics: {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number | null;
    topLanguage: string | null;
  };
}

export class MetricsCard extends HTMLElement {
  state: MetricsCardState = 'empty';
  metrics?: MetricsPayload;
  errorMessage = '';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  setState(
    state: MetricsCardState,
    metrics?: MetricsPayload,
    errorMessage = '',
  ) {
    this.state = state;
    this.metrics = metrics;
    this.errorMessage = errorMessage;
    this.render();
  }

  render() {
    if (!this.shadowRoot) return;

    const body =
      this.state === 'loading'
        ? `<p class="muted">Cargando métricas…</p>`
        : this.state === 'error'
          ? `<p class="err">${this.errorMessage || 'No se pudieron cargar las métricas.'}</p>`
          : this.state === 'empty'
            ? `<p class="muted">Busca un usuario para ver métricas.</p>`
            : this.metrics
              ? `
        <ul class="metrics">
          <li><span>Estrellas totales</span><strong>${this.metrics.metrics.totalStars}</strong></li>
          <li><span>Ratio seguidores/repos</span><strong>${this.metrics.metrics.followersToReposRatio}</strong></li>
          <li><span>Días desde último push</span><strong>${this.metrics.metrics.lastPushDaysAgo === null ? '—' : this.metrics.metrics.lastPushDaysAgo}</strong></li>
          <li><span>Lenguaje principal</span><strong>${this.metrics.metrics.topLanguage === null ? '—' : this.metrics.metrics.topLanguage}</strong></li>
        </ul>
      `
              : `<p class="muted">Sin datos.</p>`;

    this.shadowRoot.innerHTML = `
      <style>
        .metrics {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          font-size: 0.9rem;
          color: var(--color-light);
        }
        .metrics li {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          border-bottom: 1px solid var(--color-accent-light);
          padding-bottom: 0.35rem;
        }
        .metrics span { opacity: 0.85; }
        .muted { color: var(--color-light); opacity: 0.8; margin: 0; text-align: center; }
        .err { color: #fca5a5; margin: 0; text-align: center; }
      </style>
      <app-card title="Métricas GitHub">
        <div slot="content">${body}</div>
      </app-card>
    `;
  }
}

if (!customElements.get('metrics-card')) {
  customElements.define('metrics-card', MetricsCard);
}
