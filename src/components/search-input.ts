export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private controller?: AbortController;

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
          border: 2px solid var(--color-accent-dark, #0366d6);
          border-radius: 0.25rem;
          padding: 0.5rem;
          width: 20rem;
          font-size: 1rem;
        }
        
        input:focus {
          outline: none;
          border-color: var(--color-accent-darker, #0256c7);
          box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.2);
        }
        
        button {
          background-color: var(--color-accent-dark, #0366d6);
          color: white;
          border: none;
          border-radius: 0.25rem;
          padding: 0.5rem 1rem;
          font-size: 1rem;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        
        button:hover:not(:disabled) {
          background-color: var(--color-accent-darker, #0256c7);
        }
        
        button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
          opacity: 0.6;
        }
        
        button:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.4);
        }
        
        .loading {
          position: relative;
          pointer-events: none;
        }
        
        .loading::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 1rem;
          height: 1rem;
          margin: -0.5rem 0 0 -0.5rem;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
      <div class="search-container">
        <input type="text" placeholder="Escribe un nombre de usuario de GitHub" />
        <button type="button">Buscar</button>
      </div>
    `;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
  }

  addEvents() {
    this.button.addEventListener('click', () => {
      this.handleSearch();
    });

    this.input.addEventListener('keypress', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        this.handleSearch();
      }
    });

    this.input.addEventListener('input', () => {
      this.updateButtonState();
    });

    this.updateButtonState();
  }

  private handleSearch() {
    const username = this.input.value.trim();
    if (!username) return;

    this.setLoadingState(true);
    this.fetchMetrics(username);
  }

  private updateButtonState() {
    const hasValue = this.input.value.trim().length > 0;
    this.button.disabled = !hasValue || this.button.classList.contains('loading');
  }

  private setLoadingState(loading: boolean) {
    if (loading) {
      this.button.classList.add('loading');
      this.button.textContent = '';
      this.button.disabled = true;
      this.input.disabled = true;
    } else {
      this.button.classList.remove('loading');
      this.button.textContent = 'Buscar';
      this.input.disabled = false;
      this.updateButtonState();
    }
  }

  private fetchMetrics(username: string) {
    this.controller?.abort();
    this.controller = new AbortController();

    this.dispatchEvent(
      new CustomEvent('loading', { detail: true, bubbles: true })
    );

    fetch(`http://localhost:3000/api/metrics/${username}`, { 
      signal: this.controller.signal 
    })
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('Usuario no encontrado en GitHub');
          } else if (res.status === 429) {
            throw new Error('Límite de peticiones excedido. Intenta más tarde.');
          } else if (res.status === 503) {
            throw new Error('Servicio no disponible. Intenta más tarde.');
          } else {
            throw new Error(`Error ${res.status}: ${res.statusText}`);
          }
        }
        return res.json();
      })
      .then((metricsData) => {
        console.log('Datos de métricas recibidos:', metricsData);
        
        this.dispatchEvent(
          new CustomEvent('metrics-data', { 
            detail: metricsData, 
            bubbles: true 
          })
        );

        return this.fetchUserProfile(username);
      })
      .then((userData) => {
        if (userData) {
          this.dispatchEvent(
            new CustomEvent('user-info', { 
              detail: userData, 
              bubbles: true 
            })
          );
        }
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') {
          console.log('Petición cancelada');
          return;
        }
        console.error('Error fetching metrics:', err);
        this.dispatchEvent(
          new CustomEvent('error', { 
            detail: err.message, 
            bubbles: true 
          })
        );
      })
      .finally(() => {
        this.setLoadingState(false);
        this.dispatchEvent(
          new CustomEvent('loading', { 
            detail: false, 
            bubbles: true 
          })
        );
      });
  }

  private async fetchUserProfile(username: string): Promise<any> {
    try {
      const response = await fetch(`http://localhost:3000/api/profile/${username}`);
      if (!response.ok) throw new Error('Error fetching user profile');
      return await response.json();
    } catch (error) {
      console.warn('No se pudo obtener el perfil completo:', error);
      return null;
    }
  }

  clear() {
    this.input.value = '';
    this.updateButtonState();
  }

  focus() {
    this.input.focus();
  }
}

customElements.define('search-input', SearchInput);