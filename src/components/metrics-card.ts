import './app-card';

// ============================================
// CONFIGURATION CONSTANTS
// ============================================

/**
 * Activity thresholds based on days since last push
 */
const ACTIVITY_THRESHOLDS = {
  VERY_ACTIVE: 5,    // ≤ 5 days: very active
  ACTIVE: 20,        // ≤ 20 days: active
  MODERATE: 60,      // ≤ 60 days: moderately slow
  // > 60 days: inactive
} as const;

/**
 * Popularity thresholds based on total stars
 */
const POPULARITY_THRESHOLDS = {
  LOW: 30,           // < 30: low popularity
  GROWING: 300,      // < 300: growing
  POPULAR: 1000,     // < 1000: popular
  // ≥ 1000: star
} as const;

// ============================================
// ENUMS AND TYPES
// ============================================

type ActivityLevel = 'high' | 'medium' | 'slow' | 'low';
const ActivityLevel = {
  HIGH: 'high' as ActivityLevel,
  MEDIUM: 'medium' as ActivityLevel,
  SLOW: 'slow' as ActivityLevel,
  LOW: 'low' as ActivityLevel,
};

type PopularityLevel = 'low' | 'growing' | 'popular' | 'star';
const PopularityLevel = {
  LOW: 'low',
  GROWING: 'growing',
  POPULAR: 'popular',
  STAR: 'star',
} as const;

const ActivityLabel = {
  VERY_ACTIVE: 'Activo esta semana',
  ACTIVE: 'Activo',
  MODERATE: 'Poco activo',
  INACTIVE: 'Inactivo',
  NO_COLLABORATIONS: 'Sin cooperaciones',
} as const;

const PopularityLabel = {
  LOW: 'Poco popular',
  GROWING: 'De camino',
  POPULAR: 'Popular',
  STAR: 'Estrella',
} as const;

// ============================================
// STYLE CONSTANTS
// ============================================

const COLORS = {
  GREEN: '#22c55e',
  LIME: '#84cc16',
  YELLOW: '#eab308',
  RED: '#ef4444',
  GRAY: '#9ca3af',
  BLUE: '#3b82f6',
  ORANGE: '#f59e0b',
} as const;

const ICONS = {
  FIRE: '🔥',
  BOLT: '⚡',
  TURTLE: '🐢',
  SLEEP: '😴',
  USER: '👤',
  ROCKET: '🚀',
  STAR: '⭐',
  GLOWING_STAR: '🌟',
  CHART: '📊',
  SEARCH: '🔍',
  ERROR: '⚠️',
  LOADING: '⏳',
} as const;

// ============================================
// TYPES
// ============================================

export interface MetricsData {
  totalStars: number;
  followersToReposRatio: number;
  lastPushDaysAgo: number | null;
}

interface StatusDisplay {
  label: string;
  color: string;
  icon: string;
}

type MetricsCardState = 'empty' | 'loading' | 'error' | 'data';

// ============================================
// MAIN CLASS
// ============================================

export class MetricsCard extends HTMLElement {
  private metrics?: MetricsData;
  private state: MetricsCardState = 'empty';
  private errorMessage: string = '';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ['state'];
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'state' && oldValue !== newValue) {
      this.state = newValue as MetricsCardState;
      this.render();
    }
  }

  set data(metrics: MetricsData | undefined) {
    this.metrics = metrics;
    this.state = metrics ? 'data' : 'empty';
    this.render();
  }

  set error(message: string) {
    this.errorMessage = message;
    this.state = 'error';
    this.render();
  }

  getState(): MetricsCardState {
    return this.state;
  }

  setState(state: MetricsCardState) {
    this.state = state;
    this.render();
  }

  // ============================================
  // BUSINESS LOGIC METHODS
  // ============================================

  /**
   * Determines activity level based on days since last push
   */
  private getActivityStatus(days: number | null): StatusDisplay {
    if (days === null) {
      return {
        label: ActivityLabel.NO_COLLABORATIONS,
        color: COLORS.GRAY,
        icon: ICONS.SLEEP,
      };
    }
    if (days <= ACTIVITY_THRESHOLDS.VERY_ACTIVE) {
      return {
        label: ActivityLabel.VERY_ACTIVE,
        color: COLORS.GREEN,
        icon: ICONS.FIRE,
      };
    }

    if (days <= ACTIVITY_THRESHOLDS.ACTIVE) {
      return {
        label: ActivityLabel.ACTIVE,
        color: COLORS.LIME,
        icon: ICONS.BOLT,
      };
    }

    if (days <= ACTIVITY_THRESHOLDS.MODERATE) {
      return {
        label: ActivityLabel.MODERATE,
        color: COLORS.YELLOW,
        icon: ICONS.TURTLE,
      };
    }

    return {
      label: ActivityLabel.INACTIVE,
      color: COLORS.RED,
      icon: ICONS.SLEEP,
    };
  }

  /**
   * Determines popularity level based on total stars
   */
  private getPopularityStatus(stars: number): StatusDisplay {
    if (stars < POPULARITY_THRESHOLDS.LOW) {
      return {
        label: PopularityLabel.LOW,
        color: COLORS.GRAY,
        icon: ICONS.USER,
      };
    }

    if (stars < POPULARITY_THRESHOLDS.GROWING) {
      return {
        label: PopularityLabel.GROWING,
        color: COLORS.BLUE,
        icon: ICONS.ROCKET,
      };
    }

    if (stars < POPULARITY_THRESHOLDS.POPULAR) {
      return {
        label: PopularityLabel.POPULAR,
        color: COLORS.GREEN,
        icon: ICONS.STAR,
      };
    }

    return {
      label: PopularityLabel.STAR,
      color: COLORS.ORANGE,
      icon: ICONS.GLOWING_STAR,
    };
  }

  /**
   * Formats ratio to one decimal place
   */
  private formatRatio(ratio: number): string {
    const DECIMAL_PLACES = 1;
    if (!isFinite(ratio) || ratio === 0) return '0.0';
    return ratio.toFixed(DECIMAL_PLACES);
  }

  /**
   * Gets CSS class for popularity level
   */
  private getPopularityClass(stars: number): PopularityLevel {
    if (stars < POPULARITY_THRESHOLDS.LOW) return PopularityLevel.LOW;
    if (stars < POPULARITY_THRESHOLDS.GROWING) return PopularityLevel.GROWING;
    if (stars < POPULARITY_THRESHOLDS.POPULAR) return PopularityLevel.POPULAR;
    return PopularityLevel.STAR;
  }

  /**
   * Gets CSS class for activity level
   */
  private getActivityClass(days: number | null): ActivityLevel {
    if (days === null) return ActivityLevel.LOW;
    if (days <= ACTIVITY_THRESHOLDS.VERY_ACTIVE) return ActivityLevel.HIGH;
    if (days <= ACTIVITY_THRESHOLDS.ACTIVE) return ActivityLevel.MEDIUM;
    if (days <= ACTIVITY_THRESHOLDS.MODERATE) return ActivityLevel.SLOW;
    return ActivityLevel.LOW;
  }

  // ============================================
  // RENDERING METHODS
  // ============================================

  render() {
    if (!this.shadowRoot) return;

    switch (this.state) {
      case 'empty':
        this.renderEmpty();
        break;
      case 'loading':
        this.renderLoading();
        break;
      case 'error':
        this.renderError();
        break;
      case 'data':
        this.renderData();
        break;
      default:
        this.renderEmpty();
    }
  }

  private renderEmpty() {
    this.shadowRoot!.innerHTML = `
      <style>
        ${this.getBaseStyles()}
        
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
          color: var(--color-light);
          opacity: 0.7;
        }
        
        .empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        
        .empty-text {
          font-size: 0.95rem;
        }
      </style>
      <app-card title="Métricas del perfil">
        <div slot="content" class="empty-state" role="status" aria-label="Sin datos de métricas">
          <div class="empty-icon">${ICONS.SEARCH}</div>
          <div class="empty-text">Ingresa un usuario para ver sus métricas</div>
        </div>
      </app-card>
    `;
  }

  private renderLoading() {
    this.shadowRoot!.innerHTML = `
      <style>
        ${this.getBaseStyles()}
        
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
        }
        
        .spinner {
          width: 2.5rem;
          height: 2.5rem;
          border: 0.25rem solid rgba(255, 255, 255, 0.1);
          border-top-color: var(--color-accent, #3b82f6);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .loading-text {
          color: var(--color-light);
          font-size: 0.95rem;
        }
      </style>
      <app-card title="Métricas del perfil">
        <div slot="content" class="loading-state" role="status" aria-label="Cargando métricas">
          <div class="spinner"></div>
          <div class="loading-text">Cargando métricas...</div>
        </div>
      </app-card>
    `;
  }

  private renderError() {
    this.shadowRoot!.innerHTML = `
      <style>
        ${this.getBaseStyles()}
        
        .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          text-align: center;
        }
        
        .error-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }
        
        .error-text {
          color: #ef4444;
          font-size: 0.9rem;
          background: rgba(239, 68, 68, 0.1);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
        }
      </style>
      <app-card title="Métricas del perfil">
        <div slot="content" class="error-state" role="alert" aria-label="Error al cargar métricas">
          <div class="error-icon">${ICONS.ERROR}</div>
          <div class="error-text">${this.errorMessage || 'Error al cargar las métricas'}</div>
        </div>
      </app-card>
    `;
  }

  private renderData() {
    if (!this.metrics) {
      this.renderEmpty();
      return;
    }

    const activity = this.getActivityStatus(this.metrics.lastPushDaysAgo);
    const popularity = this.getPopularityStatus(this.metrics.totalStars);

    this.shadowRoot!.innerHTML = `
      <style>
        ${this.getBaseStyles()}
        
        .metrics-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 1rem;
        }

        .metric-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          border-radius: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          transition: transform 0.2s ease, background 0.2s ease;
        }

        .metric-item:hover {
          transform: translateX(4px);
          background: rgba(255, 255, 255, 0.1);
        }

        .metric-icon {
          font-size: 1.5rem;
          width: 2.5rem;
          height: 2.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--metric-bg, rgba(255,255,255,0.1));
        }

        .metric-content {
          flex: 1;
        }

        .metric-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--color-light);
        }

        .metric-label {
          font-size: 0.75rem;
          color: var(--color-light);
          opacity: 0.7;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .metric-status {
          font-size: 0.8rem;
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-weight: 500;
          white-space: nowrap;
        }

        /* Activity colors */
        .activity-high { --metric-bg: rgba(34, 197, 94, 0.2); }
        .activity-medium { --metric-bg: rgba(132, 204, 22, 0.2); }
        .activity-slow { --metric-bg: rgba(234, 179, 8, 0.2); }
        .activity-low { --metric-bg: rgba(239, 68, 68, 0.2); }

        /* Popularity colors */
        .popularity-low { --metric-bg: rgba(156, 163, 175, 0.2); }
        .popularity-growing { --metric-bg: rgba(59, 130, 246, 0.2); }
        .popularity-popular { --metric-bg: rgba(34, 197, 94, 0.2); }
        .popularity-star { --metric-bg: rgba(245, 158, 11, 0.2); }
      </style>

      <app-card title="Métricas del perfil">
        <div slot="content" class="metrics-container" role="region" aria-label="Métricas del usuario">
          
          <!-- Total Stars -->
          <div class="metric-item popularity-${this.getPopularityClass(this.metrics.totalStars)}" 
               role="listitem" 
               aria-label="Popularidad: ${this.metrics.totalStars} estrellas, estado ${popularity.label}">
            <div class="metric-icon" aria-hidden="true">${popularity.icon}</div>
            <div class="metric-content">
              <div class="metric-value" aria-label="${this.metrics.totalStars} estrellas totales">
                ${this.metrics.totalStars?.toLocaleString()}
              </div>
              <div class="metric-label">Estrellas totales</div>
            </div>
            <div class="metric-status" 
                 style="background: ${popularity.color}20; color: ${popularity.color}"
                 aria-label="Nivel de popularidad: ${popularity.label}">
              ${popularity.label}
            </div>
          </div>

          <!-- Followers to Repos Ratio -->
          <div class="metric-item" 
               role="listitem"
               aria-label="Ratio followers por repositorio: ${this.formatRatio(this.metrics.followersToReposRatio)}">
            <div class="metric-icon" aria-hidden="true">${ICONS.CHART}</div>
            <div class="metric-content">
              <div class="metric-value">${this.formatRatio(this.metrics.followersToReposRatio)}</div>
              <div class="metric-label">Ratio followers/repos</div>
            </div>
          </div>

          <!-- Last Push -->
          <div class="metric-item activity-${this.getActivityClass(this.metrics.lastPushDaysAgo)}"
               role="listitem"
               aria-label="Última actividad: ${this.metrics.lastPushDaysAgo === null ? 'Sin cooperaciones' : this.metrics.lastPushDaysAgo + ' días'}, estado ${activity.label}">
            <div class="metric-icon" aria-hidden="true">${activity.icon}</div>
            <div class="metric-content">
              <div class="metric-value">
                ${this.metrics.lastPushDaysAgo === null ? 'Sin cooperaciones' : `${this.metrics.lastPushDaysAgo} días`}
              </div>
              <div class="metric-label">Último push</div>
            </div>
            <div class="metric-status" 
                 style="background: ${activity.color}20; color: ${activity.color}"
                 aria-label="Nivel de actividad: ${activity.label}">
              ${activity.label}
            </div>
          </div>

        </div>
      </app-card>
    `;
  }

  private getBaseStyles(): string {
    return `
      :host {
        display: block;
      }
    `;
  }
}

if (!customElements.get('metrics-card')) {
  customElements.define('metrics-card', MetricsCard);
}
