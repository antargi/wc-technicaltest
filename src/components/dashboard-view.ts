import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import './metrics-card';
import { SearchInput } from './search-input';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';
import type { MetricsCard } from './metrics-card';

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private payload: any = null;
  private metricsPayload: any = null;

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
    }
    if (this.state === 'error') {
      const errorCard = document.createElement('error-card') as ErrorCard;
      errorCard.error = this.payload;
      container.appendChild(errorCard);
    }
    if (this.state === 'success') {
      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.payload;
      console.log('userCard', this.payload, userCard);
      container.appendChild(userCard);

      // Add metrics card if metrics data is available
      if (this.metricsPayload) {
        const metricsCard = document.createElement('metrics-card') as MetricsCard;
        metricsCard.data = this.metricsPayload;
        container.appendChild(metricsCard);
      }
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
        this.payload = event.detail;
        this.updateUI();
      }
    });
    finder.addEventListener('metrics-info', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsPayload = event.detail;
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
