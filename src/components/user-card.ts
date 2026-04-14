import './app-card';
import './user-info';
import type { MetricsApiResponse, User } from '../types/types';

type MetricsUi =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready'; data: MetricsApiResponse }
  | { phase: 'error'; message: string };

export class UserCard extends HTMLElement {
  user?: User | null;
  private metricsUi: MetricsUi = { phase: 'idle' };

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set data(user: User | undefined) {
    this.user = user;
    this.render();
  }

  setMetricsState(metricsUi: MetricsUi) {
    this.metricsUi = metricsUi;
    this.render();
  }

  private renderMetrics(): string {
    if (this.metricsUi.phase === 'loading') {
      return `<p class="muted">Cargando métricas…</p>`;
    }
    if (this.metricsUi.phase === 'error') {
      return `<p class="err">${this.metricsUi.message || 'No se pudieron cargar las métricas.'}</p>`;
    }
    if (this.metricsUi.phase !== 'ready') {
      return `<p class="muted">Busca un usuario para ver métricas.</p>`;
    }

    const metrics = this.metricsUi.data.metrics;
    return `
      <ul class="metrics">
        <li><span>Estrellas totales</span><strong>${metrics.totalStars}</strong></li>
        <li><span>Ratio seguidores/repos</span><strong>${metrics.followersToReposRatio}</strong></li>
        <li><span>Días desde último push</span><strong>${metrics.lastPushDaysAgo === null ? '—' : metrics.lastPushDaysAgo}</strong></li>
        <li><span>Lenguaje principal</span><strong>${metrics.topLanguage === null ? '—' : metrics.topLanguage}</strong></li>
      </ul>
    `;
  }

  render() {
    if (!this.shadowRoot || !this.user) {
      this.shadowRoot!.innerHTML = '';
      return;
    }

    this.shadowRoot.innerHTML = `
      <style>
        .go-button {
          background: var(--color-accent-dark);
          color: var(--color-white);
          padding: .5rem .5rem;
          border-radius: .8rem;
          border: none;
          cursor: pointer;
          font-weight: 500;
          transition: background 0.2s ease;
          margin: 0 auto;
          display: block;
        }
        .go-button:hover {
          background: var(--color-accent);
        }
        .section-title {
          margin: 1rem 0 0.5rem;
          font-size: 0.95rem;
          color: var(--color-light);
          opacity: 0.9;
        }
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
      <app-card title="Información de usuario">
        <div slot="content">
          <user-info></user-info>
          <h3 class="section-title">Métricas GitHub</h3>
          ${this.renderMetrics()}
        </div>
        <button slot="action" class="go-button">Ir al perfil</button>
      </app-card>
    `;

    const userInfo = this.shadowRoot!.querySelector('user-info') as any;
    if (userInfo) {
      userInfo.data = this.user;
    }

    const button = this.shadowRoot!.querySelector('.go-button');
    if (button) {
      button.addEventListener('click', () => {
        if (this.user?.htmlUrl) {
          window.open(this.user.htmlUrl, '_blank');
        }
      });
    }
  }
}

customElements.define('user-card', UserCard);
