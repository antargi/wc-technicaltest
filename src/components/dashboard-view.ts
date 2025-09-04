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

type Metrics = {
  popularity: number;
  followerToFollowingRatio: number;
  recentActivity: string;
};

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private userData: any = null;
  private metricsData: Metrics | null = null;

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
      errorCard.error = this.userData;
      container.appendChild(errorCard);
      return;
    }
    
    if (this.state === 'success' && this.userData) {
      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.userData;
      container.appendChild(userCard);
      
      if (this.metricsData) {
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
      if (event instanceof CustomEvent && event.detail === true) {
        this.state = 'loading';
        this.userData = null;
        this.metricsData = null;
        this.updateUI();
      }
    });
    
    finder.addEventListener('error', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'error';
        this.userData = event.detail;
        this.metricsData = null;
        this.updateUI();
      }
    });
    
    this.addEventListener('user-info', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.state = 'success';
        this.userData = UserAdapter.convert(event.detail);
        this.updateUI();
      }
    });
    
    this.addEventListener('metrics', (event: Event) => {
      if (event instanceof CustomEvent) {
        this.metricsData = event.detail;
        if (this.state === 'success') {
          this.updateUI();
        }
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
