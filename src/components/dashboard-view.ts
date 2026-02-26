import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import './metrics-card';
import { SearchInput } from './search-input';
import { UserAdapter } from '../adapters/userAdapter';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';
import type { MetricsCard } from './metrics-card';
import type { UserWithMetrics } from '../types/types';

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private payload: unknown = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.addEvents();
  }

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        
        .dashboard-wrapper {
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
          box-sizing: border-box;
        }
        
        .content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem;
        }
        
        @media (max-width: 640px) {
          .content {
            padding: 0;
          }
          
          cards-container {
            width: 100%;
          }
        }
        
        search-input {
          width: 100%;
          max-width: 100%;
        }
      </style>
      <div class="dashboard-wrapper">
        <div class="content">
          <search-input id="finder"></search-input>
          <cards-container id="cardsContainer"></cards-container>
        </div>
      </div>
    `;

    this.updateUI();
  }

  updateUI() {
    const container = this.shadowRoot!.querySelector('#cardsContainer')!;
    container.innerHTML = '';

    if (this.state === 'loading') {
      container.innerHTML = `<loading-spinner></loading-spinner>`;
    }
    if (this.state === 'error') {
      const errorCard = document.createElement('error-card') as ErrorCard;
      errorCard.error = String(this.payload);
      container.appendChild(errorCard);
    }
    if (this.state === 'success') {
      let payload: UserWithMetrics = this.payload as UserWithMetrics;
      const container = this.shadowRoot!.querySelector('#cardsContainer');
      if (!container) return;

      // Create flex wrapper for responsive layout
      const wrapper = document.createElement('div');
      wrapper.className = 'cards-wrapper';
      wrapper.innerHTML = `
        <style>
          .cards-wrapper {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
            width: 100%;
          }
          .cards-wrapper > * {
            flex: 1;
          }
          @media (min-width: 768px) {
            .cards-wrapper {
              flex-direction: row;
              align-items: stretch;
            }
          }
        </style>
      `;

      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = payload;

      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.data = {
        totalStars: payload.metrics.totalStars,
        followersToReposRatio: payload.metrics.followersToReposRatio ?? 0,
        lastPushDaysAgo: payload.metrics.lastPushDaysAgo
      };

      wrapper.appendChild(userCard);
      wrapper.appendChild(metricsCard);
      // Focus management: move focus to results for screen readers
      wrapper.setAttribute('tabindex', '-1');
      wrapper.id = 'search-results';
      wrapper.setAttribute('aria-label', `Resultados para ${payload.name}`);
      container.appendChild(wrapper);
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;

    finder.addEventListener('loading', (event: Event) => {
      if (event instanceof CustomEvent && event.detail === true) {
        this.state = 'loading';
        this.payload = null;
        this.updateUI();
      }
    });

    finder.addEventListener('error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'error';
        this.payload = event.detail;
        this.updateUI();
      }
    });

    finder.addEventListener('user-info', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'success';
        this.payload = UserAdapter.convert(event.detail) as UserWithMetrics;
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
