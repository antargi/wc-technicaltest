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
import type { ProfileResponse } from '../services/api.service';

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private payload: any = null;
  private currentUsername = '';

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
        .content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem;
        }

        .results {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          justify-content: center;
          width: 100%;
          max-width: 50rem;
        }

        .results > * {
          flex: 1;
          min-width: 15rem;
          max-width: 24rem;
        }
      </style>
      <div class="content">
        <search-input id="finder"></search-input>
        <div class="results" id="results"></div>
      </div>
    `;

    this.updateUI();
  }

  updateUI() {
    const container = this.shadowRoot!.querySelector('#results')!;
    container.innerHTML = '';

    if (this.state === 'loading') {
      container.innerHTML = `<loading-spinner></loading-spinner>`;
    }

    if (this.state === 'error') {
      const errorCard = document.createElement('error-card') as ErrorCard;
      errorCard.error = this.payload;
      container.appendChild(errorCard);
    }

    if (this.state === 'success') {
      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.payload;
      container.appendChild(userCard);

      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.username = this.currentUsername;
      container.appendChild(metricsCard);
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;

    finder.addEventListener('loading', (event: Event) => {
      if (event instanceof CustomEvent && event.detail === true) {
        this.state = 'loading';
        this.payload = null;
        this.currentUsername = '';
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

    finder.addEventListener('profile-loaded', (event: Event) => {
      if (event instanceof CustomEvent) {
        const profile = event.detail as ProfileResponse;
        this.state = 'success';
        this.currentUsername = profile.username;
        this.payload = UserAdapter.fromApi(profile);
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}