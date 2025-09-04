import './app-card';

type Metrics = {
  popularity: number;
  followerToFollowingRatio: number;
  recentActivity: string;
};

export class MetricsCard extends HTMLElement {
  private metrics?: Metrics | null;
  private isLoading = false;
  private error?: string;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set loading(loading: boolean) {
    this.isLoading = loading;
    this.render();
  }

  set errorMessage(message: string | undefined) {
    this.error = message;
    this.render();
  }

  set data(metrics: Metrics | undefined) {
    this.metrics = metrics || null;
    this.render();
  }

  render() {
    if (!this.shadowRoot) return;

    if (this.isLoading) {
      this.shadowRoot.innerHTML = `
        <app-card title="Métricas de GitHub">
          <loading-spinner slot="content"></loading-spinner>
        </app-card>
      `;
      return;
    }

    if (this.error) {
      this.shadowRoot.innerHTML = `
        <app-card title="Métricas de GitHub">
          <error-card message="${this.error}"></error-card>
        </app-card>
      `;
      return;
    }

    if (!this.metrics) {
      this.shadowRoot.innerHTML = `
        <app-card title="Métricas de GitHub">
          <p>Busca un usuario para ver sus métricas</p>
        </app-card>
      `;
      return;
    }

    const { popularity, followerToFollowingRatio, recentActivity } =
      this.metrics;

    this.shadowRoot.innerHTML = `
      <style>
        .metrics-container {
          display: grid;
          gap: 1rem;
          padding: 1rem;
        }
        
        .metric {
          background: var(--color-bg-secondary);
          border-radius: 8px;
          padding: 1rem;
          text-align: center;
        }
        
        .metric-value {
          font-size: 1.5rem;
          font-weight: bold;
          color: var(--color-accent);
          margin: 0.5rem 0;
        }
        
        .metric-label {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
        }
        
        .activity {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }
        
        .activity-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: ${
            recentActivity === 'Activo recientemente' ? '#4caf50' : '#f44336'
          };
        }
      </style>
      
      <app-card title="Métricas de GitHub">
        <div class="metrics-container" slot="content">
          <div class="metric">
            <div class="metric-value">${popularity.toLocaleString()}</div>
            <div class="metric-label">Puntos de Popularidad</div>
            <small>Estrellas + Forks + Seguidores</small>
          </div>
          
          <div class="metric">
            <div class="metric-value">${followerToFollowingRatio.toFixed(
              1
            )}</div>
            <div class="metric-label">Ratio Seguidores/Siguiendo</div>
            <small>${
              followerToFollowingRatio > 1 ? 'Más seguido' : 'Sigue a más'
            }</small>
          </div>
          
          <div class="metric">
            <div class="activity">
              <span class="activity-dot"></span>
              <div class="metric-value">${recentActivity}</div>
            </div>
            <div class="metric-label">Actividad Reciente</div>
          </div>
        </div>
      </app-card>
    `;
  }
}

customElements.define('metrics-card', MetricsCard);
