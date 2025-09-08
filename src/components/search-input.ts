import { enviroment } from "../enviroments/enviroment";

export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private searchButton!: HTMLButtonElement;
  private controller?: AbortController;
  private pendingRequests: Set<string> = new Set();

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
        .search-container {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }
        
        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem;
          padding: 0.5rem;
          width: 20rem;
        }
        
        button {
          background-color: var(--color-accent-dark);
          color: white;
          border: none;
          border-radius: 0.25rem;
          padding: 0.5rem 1rem;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.2s;
        }
        
        button:hover:not(:disabled) {
          background-color: var(--color-accent-darker, #1a1a1a);
        }
        
        button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
      </style>
      <div class="search-container">
        <input type="text" placeholder="Escribe un nombre de usuario" />
        <button type="button">Buscar</button>
      </div>
    `;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.searchButton = this.shadowRoot!.querySelector('button')!;
  }

  addEvents() {
    this.searchButton.addEventListener('click', () => {
      const username = this.input.value.trim();
      if (!username) return;
      this.fetchUser(username);
    });
    
    this.input.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        const username = this.input.value.trim();
        if (!username) return;
        this.fetchUser(username);
      }
    });
  }

  fetchUser(username: string) {
    this.controller?.abort();
    this.controller = new AbortController();
    
    this.pendingRequests.clear();
    this.pendingRequests.add('profile');
    this.pendingRequests.add('metrics');
    
    this.searchButton.disabled = true;
    
    this.dispatchEvent(
      new CustomEvent('loading', { detail: true, bubbles: true })
    );

    this.fetchProfile(username)
      .then((profileData) => {
        this.dispatchEvent(
          new CustomEvent('user-info', { detail: profileData, bubbles: true })
        );
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        this.dispatchEvent(
          new CustomEvent('user-error', { detail: err.message, bubbles: true })
        );
      })
      .finally(() => {
        this.pendingRequests.delete('profile');
        this.checkAndHideLoading();
      });

    this.fetchMetrics(username)
      .then((metricsData) => {
        this.dispatchEvent(
          new CustomEvent('metrics-card', { detail: metricsData, bubbles: true })
        );
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        this.dispatchEvent(
          new CustomEvent('metrics-error', { detail: err.message, bubbles: true })
        );
      })
      .finally(() => {
        this.pendingRequests.delete('metrics');
        this.checkAndHideLoading();
      });
  }

  private checkAndHideLoading() {
    if (this.pendingRequests.size === 0) {
      this.searchButton.disabled = false;
      this.dispatchEvent(
        new CustomEvent('loading', { detail: false, bubbles: true })
      );
    }
  }

  private async fetchProfile(username: string) {
    const response = await fetch(`${enviroment.BASE_URL}/github/profiles/${username}`, {
      signal: this.controller?.signal
    });
    
    if (!response.ok) {
      throw new Error('Usuario no encontrado');
    }
    
    return response.json();
  }

  private async fetchMetrics(username: string) {
    const response = await fetch(`${enviroment.BASE_URL}/github/metrics/${username}`, {
      signal: this.controller?.signal
    });
    
    if (!response.ok) {
      throw new Error('No se pudieron cargar las métricas');
    }
    
    const data = await response.json();
    return data?.metrics;
  }

}

customElements.define('search-input', SearchInput);
