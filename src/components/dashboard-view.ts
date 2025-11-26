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
  private currentUsername: string = '';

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
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 1.5rem;
          width: 100%;
        }
        
        .initial-state {
          text-align: center;
          color: #586069;
          padding: 2rem;
          font-size: 1.1rem;
        }
        
        @media (max-width: 768px) {
          .cards-grid {
            grid-template-columns: 1fr;
          }
        }
      </style>
      <div class="content">
        <search-input id="finder"></search-input>
        <cards-container id="cardsContainer">
          <div class="initial-state">
            <p>Ingresa un nombre de usuario de GitHub para ver sus métricas</p>
          </div>
        </cards-container>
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
      errorCard.error = this.payload;
      container.appendChild(errorCard);
      return;
    }
    
    if (this.state === 'success') {
      const cardsGrid = document.createElement('div');
      cardsGrid.className = 'cards-grid';
      
      console.log('Mostrando datos en UI:', this.payload);
      
      if (this.payload.metrics) {
        const metricsCard = document.createElement('metrics-card') as MetricsCard;
        metricsCard.metrics = this.payload.metrics;
        metricsCard.username = this.currentUsername;
        cardsGrid.appendChild(metricsCard);
        console.log('Metrics card creada con datos:', this.payload.metrics);
      }
      
      if (this.payload.userInfo) {
        const userCard = document.createElement('user-card') as UserCard;
        userCard.data = this.payload.userInfo;
        cardsGrid.appendChild(userCard);
        console.log('User card creada con datos:', this.payload.userInfo);
      }
      
      container.appendChild(cardsGrid);
      return;
    }
    
    container.innerHTML = `
      <div class="initial-state">
        <p>Ingresa un nombre de usuario de GitHub para ver sus métricas</p>
      </div>
    `;
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;

    finder.addEventListener('loading', (event: Event) => {
      if (event instanceof CustomEvent) {
        console.log('Evento loading:', event.detail);
        if (event.detail === true) {
          this.state = 'loading';
          this.payload = null;
          this.updateUI();
        }
      }
    });

    finder.addEventListener('error', (event: Event) => {
      if (event instanceof CustomEvent) {
        console.log('Evento error:', event.detail);
        this.state = 'error';
        this.payload = event.detail;
        this.updateUI();
      }
    });

    finder.addEventListener('metrics-data', (event: Event) => {
      if (event instanceof CustomEvent) {
        console.log('Evento metrics-data recibido:', event.detail);
        this.state = 'success';
        this.currentUsername = event.detail.username;
        this.payload = {
          metrics: event.detail.metrics,
          userInfo: null
        };
        this.updateUI();
      }
    });

   finder.addEventListener('user-info', (event: Event) => {
  if (event instanceof CustomEvent) {
    console.log('Evento user-info recibido en Dashboard:', event.detail);
    
    const userData = UserAdapter.convert(event.detail);
    console.log('Datos convertidos para UserInfo:', userData);
    
    if (this.payload && this.payload.metrics) {
      this.payload.userInfo = userData;
    } else {
    
      this.state = 'success';
      this.payload = {
        userInfo: userData,
        metrics: null
      };
    }
    this.updateUI();
  }
});
  }

}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}