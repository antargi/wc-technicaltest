const BFF_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Tipos para las respuestas del Backend BFF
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


export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.addEvents();
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    this.controller?.abort();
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
      </style>
      <input type="text" placeholder="Escribe un nombre de usuario" />
    `;
    this.input = this.shadowRoot!.querySelector('input')!;
  }

  addEvents() {
    this.input.addEventListener('input', () => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        const userId = this.input.value.trim();
        if (!userId) return;
        this.fetchUser(userId);
      }, 500);
    });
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

        // ✅ Perfil OK
        if (profileResult.status === 'fulfilled' && metricsResult.status === 'fulfilled') {
          this.dispatchEvent(new CustomEvent('user-info', {
            detail: { ...profileResult.value, metrics: metricsResult.value.metrics },
            bubbles: true,
          }));
        } else if (profileResult.status === 'rejected') {
          this.dispatchEvent(new CustomEvent('error', {
            detail: this.translateError(profileResult.reason),
            bubbles: true,
          }));
        } else if (metricsResult.status === 'rejected') {
          this.dispatchEvent(new CustomEvent('error', {
            detail: this.translateError(metricsResult.reason),
            bubbles: true
          }));
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          this.dispatchEvent(
            new CustomEvent('loading', { detail: false, bubbles: true })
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

    return msg ?? 'Error desconocido.';
  }


}

customElements.define('search-input', SearchInput);
