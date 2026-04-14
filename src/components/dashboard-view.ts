import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import { SearchInput } from './search-input';
import { UserAdapter } from '../adapters/userAdapter';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';
import type { MetricsApiResponse, User } from '../types/types';

type MetricsUi =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready'; data: MetricsApiResponse }
  | { phase: 'error'; message: string };

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private userPayload: User | null = null;
  private metricsUi: MetricsUi = { phase: 'idle' };
  private errorMessage: string | null = null;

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
      </style>
      <div class="content">
        <search-input id="finder"></search-input>
        <cards-container id="cardsContainer"></cards-container>
      </div>
    `;

    this.updateUI();
  }

  updateUI() {
    const container = this.shadowRoot!.querySelector('#cardsContainer')!;
    container.innerHTML = '';
    if (this.state === 'loading') {
      container.innerHTML = `<loading-spinner></loading-spinner>`;
      return;
    }
    if (this.state === 'error') {
      const errorCard = document.createElement('error-card') as ErrorCard;
      errorCard.error = this.errorMessage ?? '';
      container.appendChild(errorCard);
      return;
    }
    if (this.state === 'success' && this.userPayload) {
      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.userPayload;
      if (this.metricsUi.phase === 'loading') {
        userCard.setMetricsState({ phase: 'loading' });
      } else if (this.metricsUi.phase === 'error') {
        userCard.setMetricsState({
          phase: 'error',
          message: this.metricsUi.message,
        });
      } else if (this.metricsUi.phase === 'ready') {
        userCard.setMetricsState({ phase: 'ready', data: this.metricsUi.data });
      } else {
        userCard.setMetricsState({ phase: 'idle' });
      }
      container.appendChild(userCard);
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;
    finder.addEventListener('loading', (event: Event) => {
      if (event instanceof CustomEvent && event.detail === true) {
        this.state = 'loading';
        this.userPayload = null;
        this.metricsUi = { phase: 'idle' };
        this.errorMessage = null;
        this.updateUI();
      }
    });
    finder.addEventListener('error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'error';
        this.errorMessage = String(event.detail);
        this.updateUI();
      }
    });
    finder.addEventListener('user-info', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'success';
        this.userPayload = UserAdapter.convert(event.detail);
        this.metricsUi = { phase: 'loading' };
        this.updateUI();
      }
    });
    finder.addEventListener('metrics-info', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsUi = {
          phase: 'ready',
          data: event.detail as MetricsApiResponse,
        };
        this.updateUI();
      }
    });
    finder.addEventListener('metrics-error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsUi = {
          phase: 'error',
          message: String(event.detail),
        };
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
