import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import { SearchInput } from './search-input';
import { UserAdapter } from '../adapters/userAdapter';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';

export class DashboardView extends HTMLElement {
  private state: 'idle' | 'loading' | 'error' | 'success' = 'idle';
  private payload: any = null;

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
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;
    
    // DEBUG: Logs temporales para ver qué eventos llegan
    this.addEventListener('user-info', (e) => console.log('📥 [DEBUG] user-info recibido:', e));
    this.addEventListener('error', (e) => console.log('📥 [DEBUG] error recibido:', e));
    this.addEventListener('loading', (e) => console.log('📥 [DEBUG] loading recibido:', e));
    
    finder.addEventListener('loading', (event: Event) => {
      console.log('📤 [DEBUG] loading emitido desde search-input:', event);
      if (event instanceof CustomEvent && event.detail === true) {
        this.state = 'loading';
        this.payload = null;
        this.updateUI();
      }
    });
    finder.addEventListener('error', (event: Event) => {
      console.log('📤 [DEBUG] error emitido desde search-input:', event);
      if (event instanceof CustomEvent) {
        this.state = 'error';
        this.payload = event.detail;
        this.updateUI();
      }
    });
    this.addEventListener('user-info', (event: Event) => {
      console.log('📤 [DEBUG] user-info emitido, detail:', (event as CustomEvent).detail);
      if (event instanceof CustomEvent) {
        this.state = 'success';
        this.payload = UserAdapter.convert(event.detail);
        console.log('✅ [DEBUG] Estado cambiado a success, payload:', this.payload);
        this.updateUI();
      }
    });
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
