export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private isLoading: boolean = false;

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
          background: var(--color-accent-dark, #007bff);
          color: white;
          border: none;
          border-radius: 0.25rem;
          padding: 0.5rem 1rem;
          cursor: pointer;
          font-weight: 500;
          transition: background 0.2s ease, opacity 0.2s ease;
        }

        button:hover:not(:disabled) {
          background: var(--color-accent, #0056b3);
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      </style>
      <div class="search-container">
        <input type="text" placeholder="Escribe un nombre de usuario" />
        <button>Buscar</button>
      </div>
    `;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
  }

  addEvents() {
    this.input.addEventListener('keypress', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const userId = this.input.value.trim();
        if (!userId || this.isLoading) return;
        clearTimeout(this.timer);
        this.fetchUser(userId);
      }
    });

    this.button.addEventListener('click', () => {
      const userId = this.input.value.trim();
      if (!userId || this.isLoading) return;
      clearTimeout(this.timer);
      this.fetchUser(userId);
    });
  }

  updateButtonState() {
    this.button.disabled = this.isLoading;
    this.button.textContent = this.isLoading ? 'Buscando...' : 'Buscar';
  }

  fetchUser(userId: string) {
    this.controller?.abort();
    this.controller = new AbortController();
    this.isLoading = true;
    this.updateButtonState();
    this.dispatchEvent(
      new CustomEvent('loading', { detail: true, bubbles: true })
    );
    fetch(`http://localhost:3000/users/${userId}`, { signal: this.controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Usuario no encontrado');
        return res.json();
      })
      .then((detail) => {
        this.dispatchEvent(
          new CustomEvent('user-info', { detail, bubbles: true })
        );
        // Fetch metrics after successfully fetching user
        this.fetchMetrics(userId);
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        this.dispatchEvent(
          new CustomEvent('error', { detail: err.message, bubbles: true })
        );
      })
      .finally(() => {
        this.isLoading = false;
        this.updateButtonState();
        this.dispatchEvent(
          new CustomEvent('loading', { detail: false, bubbles: true })
        );
      });
  }

  fetchMetrics(userId: string) {
    fetch(`http://localhost:3000/metrics/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Métricas no encontradas');
        return res.json();
      })
      .then((detail) => {
        this.dispatchEvent(
          new CustomEvent('metrics-info', { detail, bubbles: true })
        );
      })
      .catch((err: Error) => {
        console.error('Error fetching metrics:', err.message);
        // Don't dispatch error event for metrics, just log it
      });
  }

}

customElements.define('search-input', SearchInput);
