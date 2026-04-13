export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private isLoading = false;
  private wrapper!: HTMLDivElement;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.addEvents();
    this.updateLoadingState();
  }

  set loading(value: boolean) {
    this.isLoading = value;
    this.updateLoadingState();
  }
  get loading(): boolean {
    return this.isLoading;
  }
  public focusInput(): void {
    this.input?.focus();
  }

  private updateLoadingState() {
    if (this.wrapper) {
      this.wrapper.setAttribute('aria-busy', String(this.isLoading));
    }

    if (this.button) {
      this.button.disabled = this.isLoading;
      this.button.textContent = this.isLoading ? 'Searching...' : 'Search';
    }

    if (this.input) {
      this.input.disabled = this.isLoading;;
    }
  }


  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }

        .search-wrapper {
          display: flex;
          gap: 0.75rem;
          align-items: end;
          justify-content: center;
          flex-wrap: wrap;
          width: 100%;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          min-width: 18rem;
          flex: 1;
          max-width: 42rem;
        }

        label {
          color: white;
          font-size: 0.95rem;
          font-weight: 600;
        }

        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.5rem;
          padding: 0.85rem 1rem;
          width: 100%;
          font-size: 1rem;
          outline: none;
          box-sizing: border-box;
        }

        input:focus {
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25);
        }

        button {
          border: none;
          border-radius: 0.5rem;
          padding: 0.9rem 1.2rem;
          background: var(--color-accent-dark);
          color: white;
          cursor: pointer;
          font-size: 1rem;
          min-width: 8rem;
          transition: opacity 0.2s ease;
        }

        button:hover:enabled {
          opacity: 0.9;
        }

        button:focus {
          outline: 3px solid rgba(255, 255, 255, 0.35);
          outline-offset: 2px;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .help-text {
          color: rgba(255, 255, 255, 0.75);
          font-size: 0.85rem;
        }

        @media (max-width: 640px) {
          .search-wrapper {
            align-items: stretch;
          }

          .field-group {
            min-width: 100%;
            max-width: 100%;
          }

          button {
            width: 100%;
          }
        }
      </style>

      <div class="search-wrapper" aria-busy="false">
        <div class="field-group">
          <input
            id="github-username"
            type="search"
            placeholder="GitHub username"
            autocomplete="off"
            spellcheck="false"
          />
        </div>

        <button type="button">Buscar</button>
      </div>
    `;

    this.wrapper = this.shadowRoot!.querySelector('.search-wrapper') as HTMLDivElement;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
  }

  private addEvents() {
    this.button.addEventListener('click', () => {
      this.emitSearch();
    });

    this.input.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        this.emitSearch();
      }
    });
  }

  private emitSearch() {
    const userId = this.input.value.trim();
    if (!userId || this.isLoading) return;

    this.dispatchEvent(
      new CustomEvent('search', {
        detail: { username: userId },
        bubbles: true,
        composed: true,
      }),
    );
  }

}

if (!customElements.get('search-input')) {
  customElements.define('search-input', SearchInput);
}
