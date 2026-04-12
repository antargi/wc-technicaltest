import './cards-container';
import './user-card';
import './error-card';
import './loading-spinner';
import { SearchInput } from './search-input';
import { UserAdapter } from '../adapters/userAdapter';
import type { ErrorCard } from './error-card';
import type { UserCard } from './user-card';

type ViewState = 'idle' | 'loading' | 'error' | 'success';

interface DashboardData {
  profile: any | null;
  error: string | null;
}

export class DashboardView extends HTMLElement {
  private state: ViewState = 'idle';

  private data: DashboardData = {
    profile: null,
    error: null,
  };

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
        .content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem;
        }

        .empty-message {
          color: white;
          opacity: 0.8;
          text-align: center;
        } 

      </style>
      <div class="content">
        <search-input id="finder"></search-input>
        <cards-container id="cardsContainer"></cards-container>
      </div>
    `;

    this.updateUI();
  }

  updateUI() {
    const container = this.shadowRoot!.querySelector('#cardsContainer')!;
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');

    if (finder) {
      finder.loading = this.state === 'loading';
    }

    container.innerHTML = '';
    if (this.state === 'idle') {
      container.innerHTML = `
        <p class="empty-message">
          Search for a GitHub user to see profile details.
        </p>
      `;
      return;
    }

    if (this.state === 'loading') {
      container.innerHTML = `<loading-spinner></loading-spinner>`;
      return;
    }

    if (this.state === 'error') {
      const errorCard = document.createElement('error-card') as ErrorCard;
      errorCard.error = this.data.error ?? 'Unexpected error';
      container.appendChild(errorCard);
      return;
    }

    if (this.state === 'success') {
      const userCard = document.createElement('user-card') as UserCard;
      userCard.data = this.data.profile;
      container.appendChild(userCard);
    }
  }

  addEvents() {
    const finder = this.shadowRoot!.querySelector<SearchInput>('#finder');
    if (!finder) return;

    finder.addEventListener('search', (event: Event) => {
      if (event instanceof CustomEvent) {
        const { username } = event.detail as { username: string };
        void this.handleSearch(username);
      }
    });
  }

  private async handleSearch(username: string): Promise<void> {
    this.state = 'loading';
    this.data = {
      profile: null,
      error: null,
    };

    this.updateUI();

    try {
      const response = await fetch(`http://localhost:3000/profiles/${username}`);

      if (!response.ok) {
        throw new Error('User not found');
      }

      const rawProfile = await response.json();

      this.state = 'success';
      this.data = {
        profile: UserAdapter.convert(rawProfile),
        error: null,
      };
      this.updateUI();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected error';

      this.state = 'error';
      this.data = {
        profile: null,
        error: message,
      };
      this.updateUI();
    }
  }

}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}
