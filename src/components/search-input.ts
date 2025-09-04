const BACKEND_URL = 'http://localhost:3000/github';

export class SearchInput extends HTMLElement {
  private input!: HTMLInputElement;
  private button!: HTMLButtonElement;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private isLoading = false;

  static get observedAttributes() {
    return ['disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupElements();
    this.addEvents();
  }

  attributeChangedCallback(name: string, _oldValue: string, newValue: string) {
    if (name === 'disabled' && this.button) {
      const isDisabled = newValue !== null;
      this.button.disabled = isDisabled;
      this.input.disabled = isDisabled;
      this.isLoading = isDisabled;
      this.renderButtonState();
    }
  }

  private setupElements() {
    this.input = this.shadowRoot!.querySelector('input')!;
    this.button = this.shadowRoot!.querySelector('button')!;
  }

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        .search-container {
          display: flex;
          gap: 0.5rem;
          max-width: 100%;
        }
        
        input {
          border: 2px solid var(--color-accent-dark);
          border-radius: 0.25rem 0 0 0.25rem;
          padding: 0.5rem;
          flex: 1;
          min-width: 0;
          font-size: 1rem;
        }
        
        button {
          background-color: var(--color-accent-dark);
          color: white;
          border: none;
          border-radius: 0 0.25rem 0.25rem 0;
          padding: 0 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s;
        }
        
        button:hover:not(:disabled) {
          background-color: var(--color-accent);
        }
        
        button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
          opacity: 0.8;
        }
        
        .spinner {
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top: 2px solid white;
          width: 16px;
          height: 16px;
          animation: spin 1s linear infinite;
          margin-right: 0.5rem;
          display: none;
        }
        
        button.loading .spinner {
          display: inline-block;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .instruction {
          color: white;
        }
      </style>
      <div class="search-container">
        <input 
          type="text" 
          placeholder="Escribe un nombre de usuario" 
          aria-label="Buscar usuario de GitHub"
          aria-describedby="search-help"
        />
        <button type="button" aria-label="Buscar">
          <span class="spinner"></span>
          <span class="button-text">Buscar</span>
        </button>
      </div>
      <div id="search-help" class="sr-only instruction">Presiona Enter o haz clic en Buscar para buscar un usuario</div>
    `;

    this.setupElements();
    this.renderButtonState();
  }

  private renderButtonState() {
    if (!this.button) return;

    const buttonText = this.button.querySelector('.button-text');
    if (buttonText) {
      buttonText.textContent = this.isLoading ? 'Buscando...' : 'Buscar';
    }

    if (this.isLoading) {
      this.button.classList.add('loading');
    } else {
      this.button.classList.remove('loading');
    }
  }

  private triggerSearch() {
    const userId = this.input.value.trim();
    if (!userId || this.isLoading) return;
    this.fetchUser(userId);
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      this.triggerSearch();
    }
  };

  private handleButtonClick = () => {
    this.triggerSearch();
  };

  private handleInput = () => {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const userId = this.input.value.trim();
      if (userId) {
        this.triggerSearch();
      }
    }, 1000);
  };

  addEvents() {
    this.input.addEventListener('input', this.handleInput);
    this.input.addEventListener('keydown', this.handleKeyDown);
    this.button.addEventListener('click', this.handleButtonClick);
  }

  removeEvents() {
    this.input?.removeEventListener('input', this.handleInput);
    this.input?.removeEventListener('keydown', this.handleKeyDown);
    this.button?.removeEventListener('click', this.handleButtonClick);
  }

  async fetchUser(userId: string): Promise<void> {
    if (this.isLoading) return;

    this.isLoading = true;
    this.setAttribute('disabled', '');
    this.controller?.abort();
    this.controller = new AbortController();

    this.dispatchEvent(
      new CustomEvent('loading', {
        detail: true,
        bubbles: true,
        composed: true,
      })
    );

    try {
      const [profileRes, metricsRes] = await Promise.all([
        fetch(
          `${BACKEND_URL}/profiles?username=${encodeURIComponent(userId)}`,
          {
            signal: this.controller.signal,
            mode: 'cors',
            cache: 'no-cache',
          }
        ),
        fetch(`${BACKEND_URL}/metrics?username=${encodeURIComponent(userId)}`, {
          signal: this.controller.signal,
          mode: 'cors',
          cache: 'no-cache',
        }),
      ]);

      if (!profileRes.ok) {
        const error = await profileRes.json().catch(() => ({}));
        throw new Error(
          error.message || 'Error al cargar el perfil del usuario'
        );
      }

      if (!metricsRes.ok) {
        const error = await metricsRes.json().catch(() => ({}));
        throw new Error(
          error.message || 'Error al cargar las métricas del usuario'
        );
      }

      const [profileData, metricsData] = await Promise.all([
        profileRes.json(),
        metricsRes.json(),
      ]);

      const profile = profileData.data || profileData;
      const metrics = metricsData.data?.metrics || metricsData.metrics;

      if (!metrics) {
        throw new Error('Formato de respuesta de métricas no válido');
      }

      const user = {
        login: profile.username || '',
        name: profile.name || '',
        avatar_url: profile.avatar || '',
        bio: profile.bio || '',
        public_repos: profile.publicRepos || 0,
        followers: profile.followers || 0,
        html_url:
          profile.profileUrl || `https://github.com/${profile.username}`,
        following: profile.following || 0,
      };

      const popularity = metrics.totalStars || 0;
      const followerToFollowingRatio = metrics.followersToReposRatio || 0;
      const daysSinceUpdate =
        metrics.lastPushDaysAgo !== undefined ? metrics.lastPushDaysAgo : null;

      const recentActivity =
        daysSinceUpdate === null
          ? 'Sin actividad'
          : daysSinceUpdate < 7
          ? 'Activo recientemente'
          : `Última actualización: ${daysSinceUpdate} días`;

      this.dispatchEvent(
        new CustomEvent('user-info', {
          detail: user,
          bubbles: true,
          composed: true,
        })
      );

      this.dispatchEvent(
        new CustomEvent('metrics', {
          detail: {
            popularity,
            followerToFollowingRatio,
            recentActivity,
          },
          bubbles: true,
          composed: true,
        })
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') return;

        this.dispatchEvent(
          new CustomEvent('error', {
            detail: err.message,
            bubbles: true,
            composed: true,
          })
        );
      } else {
        this.dispatchEvent(
          new CustomEvent('error', {
            detail: 'Error al cargar los datos del usuario',
            bubbles: true,
            composed: true,
          })
        );
      }
    } finally {
      this.isLoading = false;
      this.removeAttribute('disabled');
      this.dispatchEvent(
        new CustomEvent('loading', {
          detail: false,
          bubbles: true,
          composed: true,
        })
      );
    }
  }
}

customElements.define('search-input', SearchInput);
