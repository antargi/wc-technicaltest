export class MetricsCard extends HTMLElement {
  private _metrics: any = null;
  private _username: string = '';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ['metrics', 'username'];
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'metrics' && newValue !== oldValue) {
      try {
        this._metrics = typeof newValue === 'string' ? JSON.parse(newValue) : newValue;
      } catch (e) {
        console.error('Error parsing metrics:', e);
        this._metrics = null;
      }
      this.render();
    } else if (name === 'username' && newValue !== oldValue) {
      this._username = newValue;
      this.render();
    }
  }

  set metrics(value: any) {
    this._metrics = value;
    this.render();
  }

  get metrics(): any {
    return this._metrics;
  }

  set username(value: string) {
    this._username = value;
    this.render();
  }

  get username(): string {
    return this._username;
  }

  render() {
    console.log('Renderizando metrics-card:', { 
      username: this._username, 
      metrics: this._metrics 
    });

    if (!this._metrics) {
      this.shadowRoot!.innerHTML = `
        <style>
          .metrics-card {
            background: white;
            border: 1px solid #e1e4e8;
            border-radius: 8px;
            padding: 1.5rem;
            text-align: center;
            color: #586069;
          }
        </style>
        <div class="metrics-card">
          <p>No hay datos de métricas disponibles</p>
        </div>
      `;
      return;
    }

    const { totalStars, followersToReposRatio, lastPushDaysAgo } = this._metrics;

    this.shadowRoot!.innerHTML = `
      <style>
        .metrics-card {
          background: white;
          border: 1px solid #e1e4e8;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .card-header {
          border-bottom: 1px solid #e1e4e8;
          padding-bottom: 1rem;
          margin-bottom: 1rem;
        }
        
        .card-title {
          margin: 0;
          color: #24292e;
          font-size: 1.25rem;
          text-align: center;
        }
        
        .username {
          color: #0366d6;
          font-weight: 500;
        }
        
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .metric-item {
          text-align: center;
          padding: 1rem;
          background: #f6f8fa;
          border-radius: 6px;
          border: 1px solid #e1e4e8;
        }
        
        .metric-value {
          font-size: 1.5rem;
          font-weight: bold;
          margin: 0.5rem 0;
          color: #0366d6;
        }
        
        .metric-label {
          font-size: 0.875rem;
          color: #586069;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 600;
        }
        
        .metric-description {
          font-size: 0.75rem;
          color: #6a737d;
          margin-top: 0.25rem;
        }
        
        .ratio-good { color: #2ea44f; }
        .ratio-medium { color: #e3b341; }
        .ratio-poor { color: #d73a49; }
        
        .activity-recent { color: #2ea44f; }
        .activity-moderate { color: #e3b341; }
        .activity-old { color: #d73a49; }
      </style>
      
      <div class="metrics-card">
        <div class="card-header">
          <h2 class="card-title">Métricas de <span class="username">${this._username}</span></h2>
        </div>
        
        <div class="metrics-grid">
          ${this.renderStarsMetric(totalStars)}
          ${this.renderRatioMetric(followersToReposRatio)}
          ${this.renderActivityMetric(lastPushDaysAgo)}
        </div>
      </div>
    `;
  }

  private renderStarsMetric(totalStars: number): string {
    const stars = totalStars || 0;
    let popularity = 'Baja';
    if (stars > 1000) popularity = 'Alta';
    else if (stars > 100) popularity = 'Media';

    return `
      <div class="metric-item">
        <div class="metric-label">Estrellas Totales</div>
        <div class="metric-value">${stars.toLocaleString()}</div>
        <div class="metric-description">Popularidad ${popularity}</div>
      </div>
    `;
  }

  private renderRatioMetric(ratio: number | null): string {
    if (ratio === null || ratio === undefined) {
      return `
        <div class="metric-item">
          <div class="metric-label">Ratio Seguidores/Repos</div>
          <div class="metric-value">-</div>
          <div class="metric-description">Sin repositorios públicos</div>
        </div>
      `;
    }

    const ratioClass = this.getRatioClass(ratio);
    let balance = 'Equilibrado';
    if (ratio < 1) balance = 'Enfocado en contenido';
    else if (ratio > 10) balance = 'Tipo influencer';

    return `
      <div class="metric-item">
        <div class="metric-label">Ratio Seguidores/Repos</div>
        <div class="metric-value ${ratioClass}">${ratio.toFixed(2)}</div>
        <div class="metric-description">${balance}</div>
      </div>
    `;
  }

  private renderActivityMetric(daysAgo: number | null): string {
    if (daysAgo === null || daysAgo === undefined) {
      return `
        <div class="metric-item">
          <div class="metric-label">Última Actividad</div>
          <div class="metric-value">-</div>
          <div class="metric-description">Sin actividad reciente</div>
        </div>
      `;
    }

    const activityClass = this.getActivityClass(daysAgo);
    let activity = 'Activo';
    if (daysAgo > 90) activity = 'Inactivo';
    else if (daysAgo > 30) activity = 'Moderado';

    const daysText = daysAgo === 0 ? 'Hoy' : `Hace ${daysAgo} días`;

    return `
      <div class="metric-item">
        <div class="metric-label">Última Actividad</div>
        <div class="metric-value ${activityClass}">${daysAgo}d</div>
        <div class="metric-description">${activity} • ${daysText}</div>
      </div>
    `;
  }

  private getRatioClass(ratio: number): string {
    if (ratio >= 5) return 'ratio-good';
    if (ratio >= 2) return 'ratio-medium';
    return 'ratio-poor';
  }

  private getActivityClass(daysAgo: number): string {
    if (daysAgo <= 7) return 'activity-recent';
    if (daysAgo <= 30) return 'activity-moderate';
    return 'activity-old';
  }
}

customElements.define('metrics-card', MetricsCard);