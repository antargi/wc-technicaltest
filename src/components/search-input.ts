export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private isLoading = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.addEvents();
  }

  set loading(value: boolean) {
    this.isLoading = value;

    if (this.button) {
      this.button.disabled = value;
      this.button.textContent = value ? 'Searching...' : 'Search';
    }

    if (this.input) {
      this.input.disabled = value;
    }
  }

  get loading(): boolean {
    return this.isLoading;
  }

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem;
          padding: 0.5rem;
          width: 20rem;
        }
        
        .search-wrapper {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          flex-wrap: wrap;
        }

        button {
          border: none;
          border-radius: 0.25rem;
          padding: 0.55rem 1rem;
          background: var(--color-accent-dark);
          color: white;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
      </style>

      <div class="search-wrapper">
        <input type="text" placeholder="Escribe un nombre de usuario" />
        <button type="button">Search</button>
      </div>
    `;

    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
    this.loading = this.isLoading;
  }

  addEvents() {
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

customElements.define('search-input', SearchInput);
