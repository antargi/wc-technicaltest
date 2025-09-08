import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import { SearchInput } from './search-input';
import { UserAdapter } from '../adapters/userAdapter';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';
import type { MetricsCard } from './metrics-card';

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private payload: any = null;
  private metricsData: any = null;
  private userError: string | null = null;
  private metricsError: string | null = null;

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
    if (this.state === 'success' || this.payload || this.userError) {
      if (this.userError) {
        const errorCard = document.createElement('error-card') as ErrorCard;
        errorCard.error = this.userError;
        container.appendChild(errorCard);
      } else if (this.payload) {
        const userCard = document.createElement('user-card') as UserCard;
        userCard.data = this.payload;
        container.appendChild(userCard);
      }
      
      if (this.metricsError) {
        const errorCard = document.createElement('error-card') as ErrorCard;
        errorCard.error = this.metricsError;
        container.appendChild(errorCard);
      } else if (this.metricsData) {
        const metricsCard = document.createElement('metrics-card') as MetricsCard;
        metricsCard.data = this.metricsData;
        container.appendChild(metricsCard);
      }
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;
    finder.addEventListener('loading', (event: Event) => {
      if (event instanceof CustomEvent) {
        if (event.detail === true) {
          this.state = 'loading';
          this.payload = null;
          this.metricsData = null;
          this.userError = null;
          this.metricsError = null;
          this.updateUI();
        } else if (event.detail === false) {
          if (this.payload || this.metricsData || this.userError || this.metricsError) {
            this.state = 'success';
            this.updateUI();
          }
        }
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
        this.payload = UserAdapter.convert(event.detail);
        this.userError = null;
        this.updateUI();
      }
    });
    finder.addEventListener('user-error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.userError = event.detail;
        this.payload = null;
        this.updateUI();
      }
    });
    finder.addEventListener('metrics-card', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsData = event.detail;
        this.metricsError = null;
        this.updateUI();
      }
    });
    finder.addEventListener('metrics-error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsError = event.detail;
        this.metricsData = null;
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
