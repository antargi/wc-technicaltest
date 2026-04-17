import { ApiService } from '../services/api.service';

export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private isLoading = false;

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
        .search-wrapper {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          width: 100%;
          max-width: 24rem;
        }

        input {
          flex: 1;
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.5rem;
          padding: 0.6rem 0.75rem;
          font-size: 0.95rem;
          color: var(--color-white, #fff);
          background: var(--color-bg-secondary, #1e293b);
          outline: none;
          transition: border-color 0.2s;
        }

        input:focus {
          border-color: var(--color-accent, #3b82f6);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
        }

        input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        button {
          padding: 0.6rem 1rem;
          border: none;
          border-radius: 0.5rem;
          background: var(--color-accent, #3b82f6);
          color: #fff;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
          white-space: nowrap;
        }

        button:hover:not(:disabled) {
          background: var(--color-accent-dark, #1d4ed8);
        }

        button:focus-visible {
          outline: 2px solid var(--color-accent, #3b82f6);
          outline-offset: 2px;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      </style>
      <div class="search-wrapper" role="search">
        <label for="search-field" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">
          Buscar usuario de GitHub
        </label>
        <input
          id="search-field"
          type="text"
          placeholder="Escribe un nombre de usuario"
          aria-label="Nombre de usuario de GitHub"
          autocomplete="off"
        />
        <button type="button" aria-label="Buscar usuario">
          Buscar
        </button>
      </div>
    `;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
  }

  addEvents() {
    this.input.addEventListener('input', () => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.triggerSearch(), 500);
    });

    this.input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        clearTimeout(this.timer);
        this.triggerSearch();
      }
    });

    this.button.addEventListener('click', () => {
      clearTimeout(this.timer);
      this.triggerSearch();
    });
  }

  private triggerSearch() {
    const userId = this.input.value.trim();
    if (!userId || this.isLoading) return;
    this.fetchUser(userId);
  }

  private setLoading(loading: boolean) {
    this.isLoading = loading;
    this.button.disabled = loading;
    this.input.disabled = loading;
    this.button.textContent = loading ? 'Buscando...' : 'Buscar';
  }

  private async fetchUser(userId: string) {
    this.controller?.abort();
    this.controller = new AbortController();
    this.setLoading(true);

    this.dispatchEvent(
      new CustomEvent('loading', { detail: true, bubbles: true }),
    );

    try {
      const profile = await ApiService.getProfile(userId, this.controller.signal);

      this.dispatchEvent(
        new CustomEvent('profile-loaded', { detail: profile, bubbles: true }),
      );
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;

      this.dispatchEvent(
        new CustomEvent('error', {
          detail: err instanceof Error ? err.message : 'Error desconocido',
          bubbles: true,
        }),
      );
    } finally {
      this.setLoading(false);
      this.dispatchEvent(
        new CustomEvent('loading', { detail: false, bubbles: true }),
      );
      this.input.focus();
    }
  }
}

customElements.define('search-input', SearchInput);