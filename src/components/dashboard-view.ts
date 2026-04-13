import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import './search-input';
import './metrics-card';

import { UserAdapter } from '../adapters/userAdapter';
import { MetricsAdapter } from '../adapters/metricsAdapter';
import { fetchMetrics, fetchProfile } from '../services/github.service';

import type { SearchInput } from './search-input';
import type { UserCard } from './user-card';
import type { MetricsCard } from './metrics-card';
import type { User, Metrics } from '../types/types';

type ViewState = 'idle' | 'loading' | 'error' | 'success';

interface DashboardData {
  profile: User | null;
  metrics: Metrics | null;
  error: string | null;
}

export class DashboardView extends HTMLElement {
  private state: ViewState = 'idle';
  private controller: AbortController | null = null;

  private data: DashboardData = {
    profile: null,
    metrics: null,
    error: null,
  };

  private readonly handleSearchEvent = (event: Event) => {
    if (!(event instanceof CustomEvent)) return;

    const { username } = event.detail as { username: string };
    void this.handleSearch(username);
  };

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  disconnectedCallback() {
    const finder = this.shadowRoot?.querySelector<SearchInput>('#finder');
    finder?.removeEventListener('search', this.handleSearchEvent);
    this.controller?.abort();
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
          width: 100%;
          box-sizing: border-box;
        }

        .intro {
          text-align: center;
          color: white;
        }

        .intro h1 {
          margin: 0;
          font-size: 2rem;
        }

        .intro p {
          margin: 0.5rem 0 0;
          opacity: 0.85;
        }

        .cards-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
          width: 100%;
          max-width: 1100px;
          align-items: stretch;
        }

        @media (max-width: 860px) {
          .cards-grid {
            grid-template-columns: 1fr;
          }
        }
      </style>

      <div class="content">
        <search-input id="finder"></search-input>
        <cards-container id="cardsContainer"></cards-container>
      </div>
    `;

    this.updateUI();
  }

  private addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;

    finder.addEventListener('search', this.handleSearchEvent);
  }

  private updateUI() {
    const container = this.shadowRoot!.querySelector('#cardsContainer')!;
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');

    if (finder) {
      finder.loading = this.state === 'loading';
    }

    container.innerHTML = '';
    if (this.state === 'idle') {
      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.status = 'empty';
      container.appendChild(metricsCard);
      return;
    }

    if (this.state === 'loading') {
      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.status = 'loading';
      container.appendChild(metricsCard);
      return;
    }

    if (this.state === 'error') {
      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.status = 'error';
      metricsCard.error = this.data.error ?? 'Unexpected error';
      container.appendChild(metricsCard);
      return;
    }

    if (this.state === 'success' && this.data.profile && this.data.metrics) {
      const grid = document.createElement('div');
      grid.className = 'cards-grid';

      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.data.profile;

      const metricsCard = document.createElement('metrics-card') as MetricsCard;
      metricsCard.status = 'success';
      metricsCard.data = this.data.metrics;

      grid.appendChild(userCard);
      grid.appendChild(metricsCard);
      container.appendChild(grid);
    }
  }

  private async handleSearch(username: string): Promise<void> {
    this.controller?.abort();

    const controller = new AbortController();
    this.controller = controller;

    this.state = 'loading';
    this.data = {
      profile: null,
      metrics: null,
      error: null,
    };
    this.updateUI();

    try {
      const [rawProfile, rawMetrics] = await Promise.all([
        fetchProfile(username, controller.signal),
        fetchMetrics(username, controller.signal),
      ]);

      if (controller.signal.aborted) {
        return;
      }

      this.state = 'success';
      this.data = {
        profile: UserAdapter.convert(rawProfile),
        metrics: MetricsAdapter.convert(rawMetrics),
        error: null,
      };

      this.updateUI();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      const message =
        error instanceof Error ? error.message : 'Unexpected error';

      this.state = 'error';
      this.data = {
        profile: null,
        metrics: null,
        error: message,
      };

      this.updateUI();

      const finder = this.shadowRoot?.querySelector<SearchInput>('#finder');
      finder?.focusInput();
    } finally {
      if (this.controller === controller) {
        this.controller = null;
      }
    }
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
