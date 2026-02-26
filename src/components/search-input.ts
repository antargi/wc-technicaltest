const BFF_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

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
      .then(res => res.ok ? res.json() : res.json().then(body => Promise.reject(body)));

    Promise.allSettled([profileFetch])
      .then(([profileResult]) => {
        if (signal.aborted) return;

        // ✅ Perfil OK
        if (profileResult.status === 'fulfilled') {
          this.dispatchEvent(new CustomEvent('user-info', {
            detail: profileResult.value,
            bubbles: true,
            composed: true,
          }));
        } else {
          this.dispatchEvent(new CustomEvent('user-error', {
            detail: this.translateError(profileResult.reason),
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

  private translateError(body: { statusCode?: number; code?: string; message?: string | string[] }): string {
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
