const BFF_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Types for the Backend BFF responses
interface BffProfileResponse {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  publicRepos: number;
  followers: number;
  profileUrl: string;
}

interface BffMetricsResponse {
  username: string;
  metrics: {
    totalStars: number;
    followersToReposRatio: number;
    lastPushDaysAgo: number;
  };
}

interface BffErrorResponse {
  statusCode: number;
  message?: string | string[];
  code?: string;
  timestamp?: string;
}

// Regex to validate GitHub username: 1–39 alphanumeric characters or hyphens.
const USERNAME_REGEX = /^[a-zA-Z0-9-]{1,39}$/;
const USERNAME_ERROR_MESSAGE = 'Debe ser de 1-39 caracteres alfanuméricos o guiones';


export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private form!: HTMLFormElement;
  private errorMessage!: HTMLDivElement;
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

  disconnectedCallback() {
    this.controller?.abort();
  }

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        :host {
          display: block;
        }
        
        form {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          flex-wrap: wrap;
          width: 100%;
        }
        
        .input-wrapper {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 12rem;
          gap: 0.25rem;
        }
        
        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem;
          padding: 0.5rem;
          font-size: 1rem;
          width: 100%;
          box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        
        input:focus {
          outline: 2px solid var(--color-accent-dark);
          outline-offset: 2px;
        }
        
        input.invalid {
          border-color: #ef4444;
          background-color: #fef2f2;
        }
        
        input.invalid:focus {
          outline-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
        }
        
        .error-message {
          color: #ef4444;
          font-size: 0.8rem;
          min-height: 1.2rem;
          opacity: 0;
          transition: opacity 0.2s;
        }
        
        .error-message.visible {
          opacity: 1;
        }
        
        button {
          background-color: var(--color-accent-dark);
          color: white;
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem;
          padding: 0.5rem 1rem;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s, border-color 0.2s;
          white-space: nowrap;
          margin-top: 0;
        }
        
        button:hover:not(:disabled) {
          background-color: var(--color-accent, #0056b3);
          border-color: var(--color-accent, #0056b3);
        }
        
        button:focus {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        
        button:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        
        button:disabled {
          background-color: #6c757d;
          border-color: #6c757d;
          cursor: not-allowed;
          opacity: 0.7;
        }
        
        @media (max-width: 640px) {
          form {
            flex-direction: column;
            align-items: stretch;
          }
          
          .input-wrapper {
            min-width: 100%;
          }
          
         button {
            width: 100%;
          }
        }
      </style>
      <form role="search" aria-label="Buscar usuario de GitHub">
        <div class="input-wrapper">
          <input 
            type="text" 
            placeholder="Escribe un nombre de usuario" 
            aria-label="Nombre de usuario de GitHub"
            autocomplete="off"
            aria-describedby="username-error"
          />
          <div id="username-error" class="error-message" role="alert" aria-live="polite"></div>
        </div>
        <button 
          type="submit" 
          aria-label="Buscar usuario"
        >
          Buscar
        </button>
      </form>
    `;
    this.form = this.shadowRoot!.querySelector('form')!;
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
    this.errorMessage = this.shadowRoot!.querySelector('#username-error')!;
  }

  addEvents() {
    // Perform real-time validation while the user types
    this.input.addEventListener('input', () => {
      this.validateInput();
    });

    // Only search when submitting the form (Enter key or button click
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.isValidInput()) {
        this.handleSearch();
      }
    });

    // Listen for dashboard 'loading' events to synchronize state
    this.addEventListener('loading', ((e: CustomEvent<boolean>) => {
      this.setLoadingState(e.detail);
    }) as EventListener);
  }

  private isValidInput(): boolean {
    const value = this.input.value.trim();
    if (!value) return false;
    return USERNAME_REGEX.test(value);
  }

  private validateInput(): void {
    const value = this.input.value.trim();

    if (!value) {
      // Empty field: clear the error.
      this.hideError();
      this.button.disabled = false;
      return;
    }

    if (!USERNAME_REGEX.test(value)) {
      // Invalid: show an error.
      this.showError();
      this.button.disabled = true;
    } else {
      // Valid: clear the error
      this.hideError();
      this.button.disabled = false;
    }
  }

  private showError(): void {
    this.input.classList.add('invalid');
    this.errorMessage.textContent = USERNAME_ERROR_MESSAGE;
    this.errorMessage.classList.add('visible');
  }

  private hideError(): void {
    this.input.classList.remove('invalid');
    this.errorMessage.textContent = '';
    this.errorMessage.classList.remove('visible');
  }

  private handleSearch() {
    const userId = this.input.value.trim();
    if (!userId || this.isLoading || !this.isValidInput()) return;
    this.fetchUser(userId);
  }

  private setLoadingState(loading: boolean) {
    this.isLoading = loading;

    if (loading) {
      this.button.disabled = true;
      this.button.setAttribute('aria-busy', 'true');
    } else {
      this.button.setAttribute('aria-busy', 'false');
      this.button.disabled = !this.isValidInput();
      if (this.shadowRoot!.activeElement !== this.input) {
        this.input.focus();
      }
    }
  }


  fetchUser(userId: string) {
    this.controller?.abort();
    this.controller = new AbortController();

    const signal = this.controller.signal;

    this.dispatchEvent(
      new CustomEvent('loading', { composed: true, detail: true, bubbles: true })
    );

    const profileFetch = fetch(`${BFF_BASE_URL}/profiles/${userId}`, { signal })
      .then((res): Promise<BffProfileResponse> =>
        res.ok ? res.json() : res.json().then((body: BffErrorResponse) => Promise.reject(body))
      );

    const metricsFetch = fetch(`${BFF_BASE_URL}/metrics/${userId}`, { signal })
      .then((res): Promise<BffMetricsResponse> =>
        res.ok ? res.json() : res.json().then((body: BffErrorResponse) => Promise.reject(body))
      );

    Promise.allSettled([profileFetch, metricsFetch])
      .then(([profileResult, metricsResult]) => {
        if (signal.aborted) return;

        // ✅ profile + metrics OK
        if (profileResult.status === 'fulfilled' && metricsResult.status === 'fulfilled') {
          this.dispatchEvent(new CustomEvent('user-info', {
            detail: { ...profileResult.value, metrics: metricsResult.value.metrics },
            bubbles: true,
            composed: true,
          }));
        } else if (profileResult.status === 'rejected') {
          this.dispatchEvent(new CustomEvent('error', {
            detail: this.translateError(profileResult.reason),
            bubbles: true,
            composed: true,
          }));
        } else if (metricsResult.status === 'rejected') {
          this.dispatchEvent(new CustomEvent('error', {
            detail: this.translateError(metricsResult.reason),
            bubbles: true,
            composed: true,
          }));
        } else {
          this.dispatchEvent(new CustomEvent('error', {
            detail: 'Error en la conexión.',
            bubbles: true,
            composed: true,
          }));
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          this.dispatchEvent(
            new CustomEvent('loading', { detail: false, bubbles: true, composed: true })
          );
        }
      });
  }

  private translateError(body: BffErrorResponse): string {
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;

    const map: Record<string, string> = {
      USER_NOT_FOUND: 'El usuario no fue encontrado.',
      RATE_LIMIT_EXCEEDED: 'Límite de solicitudes superado. Intenta más tarde.',
      SERVICE_UNAVAILABLE: 'El servicio no está disponible. Intenta más tarde.',
    };

    if (body.code && map[body.code]) return map[body.code];
    if (body.statusCode === 400) return 'Nombre de usuario inválido.';

    return msg ?? 'Error en la conexión.';
  }


}

customElements.define('search-input', SearchInput);
