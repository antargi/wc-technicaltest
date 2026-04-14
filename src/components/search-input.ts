import { API_BASE_URL } from '../env';

export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private form!: HTMLFormElement;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private readonly apiBaseUrl = API_BASE_URL;
  private loading = false;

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
        :host {
          display: block;
        }
        form {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
        }
        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem;
          padding: 0.5rem;
          min-width: 16rem;
          flex: 1 1 auto;
        }
        button {
          padding: 0.5rem 1rem;
          border-radius: 0.25rem;
          border: 2px solid var(--color-accent-dark);
          background: var(--color-accent-dark);
          color: var(--color-light, #f8fafc);
          cursor: pointer;
          font: inherit;
        }
        button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      </style>
      <form role="search" part="search">
        <label class="sr-only" for="github-user-input">Usuario de GitHub</label>
        <input
          id="github-user-input"
          name="q"
          type="search"
          autocomplete="off"
          placeholder="Escribe un nombre de usuario"
          enterkeyhint="search"
        />
        <button type="submit">Buscar</button>
      </form>
    `;
    this.form = this.shadowRoot!.querySelector('form')!;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
    this.syncButtonState();
  }

  private setLoading(loading: boolean) {
    this.loading = loading;
    if (loading) {
      this.setAttribute('aria-busy', 'true');
    } else {
      this.removeAttribute('aria-busy');
    }
    this.syncButtonState();
  }

  private syncButtonState() {
    const hasQuery = this.input.value.trim().length > 0;
    this.button.disabled = this.loading || !hasQuery;
  }

  addEvents() {
    this.input.addEventListener('input', () => {
      this.syncButtonState();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        const userId = this.input.value.trim();
        if (!userId) return;
        this.runSearch(userId);
      }, 500);
    });

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearTimeout(this.timer);
      const userId = this.input.value.trim();
      if (!userId) return;
      this.runSearch(userId);
    });
  }

  private runSearch(userId: string) {
    this.dispatchEvent(
      new CustomEvent('search', {
        detail: { username: userId },
        bubbles: true,
      }),
    );
    this.fetchUser(userId);
  }

  fetchUser(userId: string) {
    this.controller?.abort();
    this.controller = new AbortController();
    const { signal } = this.controller;

    this.setLoading(true);

    this.dispatchEvent(
      new CustomEvent('loading', { detail: true, bubbles: true }),
    );

    fetch(`${this.apiBaseUrl}/profiles/${userId}`, { signal })
      .then((res) => {
        if (res.status === 404) throw new Error('Usuario no encontrado');
        if (!res.ok) throw new Error('No fue posible consultar el backend');
        return res.json();
      })
      .then((profile) => {
        this.dispatchEvent(
          new CustomEvent('user-info', { detail: profile, bubbles: true }),
        );
        this.dispatchEvent(
          new CustomEvent('metrics-loading', { detail: true, bubbles: true }),
        );
        return fetch(`${this.apiBaseUrl}/metrics/${userId}`, { signal })
          .then((mres) => {
            if (mres.status === 404) {
              throw new Error('Usuario no encontrado');
            }
            if (!mres.ok) {
              throw new Error('No fue posible cargar las métricas');
            }
            return mres.json();
          })
          .then((metrics) => {
            this.dispatchEvent(
              new CustomEvent('metrics-info', { detail: metrics, bubbles: true }),
            );
          })
          .catch((err: Error) => {
            if (err.name === 'AbortError') return;
            this.dispatchEvent(
              new CustomEvent('metrics-error', {
                detail: err.message,
                bubbles: true,
              }),
            );
          })
          .finally(() => {
            this.dispatchEvent(
              new CustomEvent('metrics-loading', {
                detail: false,
                bubbles: true,
              }),
            );
          });
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        this.dispatchEvent(
          new CustomEvent('error', { detail: err.message, bubbles: true }),
        );
      })
      .finally(() => {
        this.dispatchEvent(
          new CustomEvent('loading', { detail: false, bubbles: true }),
        );
        this.setLoading(false);
      });
  }
}

if (!customElements.get('search-input')) {
  customElements.define('search-input', SearchInput);
}
