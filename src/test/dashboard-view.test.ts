import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock all child components before importing DashboardView
vi.mock('../components/cards-container', () => ({
  CardsContainer: class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot!.innerHTML = '<slot></slot>';
    }
  }
}));

vi.mock('../components/user-card', () => ({
  UserCard: class extends HTMLElement {
    data: any = null;
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

vi.mock('../components/error-card', () => ({
  ErrorCard: class extends HTMLElement {
    error: string = '';
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

vi.mock('../components/loading-spinner', () => ({
  LoadingSpinner: class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

vi.mock('../components/app-card', () => ({
  AppCard: class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

vi.mock('../components/user-info', () => ({
  UserInfo: class extends HTMLElement {
    data: any = null;
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

vi.mock('../components/search-input', () => ({
  SearchInput: class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

// Import DashboardView after mocks are set up
import { DashboardView } from '../components/dashboard-view';

describe('DashboardView', () => {
  let dashboard: DashboardView;
  let searchInput: Element | null;

  beforeEach(() => {
    dashboard = document.createElement('dashboard-view') as DashboardView;
    document.body.appendChild(dashboard);
    searchInput = dashboard.shadowRoot!.querySelector('search-input');
  });

  afterEach(() => {
    dashboard.remove();
  });

  describe('state transitions via events', () => {
    it('should render loading spinner when receiving loading event with true', () => {
      // Act: Dispatch loading event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const spinner = container!.querySelector('loading-spinner');
      expect(spinner).toBeTruthy();
    });

    it('should render error card when receiving error event from search-input', () => {
      // Arrange
      const errorMessage = 'User not found';
      
      // Act: Dispatch error event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('error', {
        detail: errorMessage,
        bubbles: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const errorCard = container!.querySelector('error-card') as any;
      expect(errorCard).toBeTruthy();
      expect(errorCard.error).toBe(errorMessage);
    });

    it('should render user card when receiving user-info event', () => {
      // Arrange
      const githubApiResponse = {
        login: 'testuser',
        avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
        name: 'Test User',
        bio: 'Test bio',
        public_repos: 42,
        html_url: 'https://github.com/test'
      };
      
      // Act: Dispatch user-info event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('user-info', {
        detail: githubApiResponse,
        bubbles: true,
        composed: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const userCard = container!.querySelector('user-card') as any;
      expect(userCard).toBeTruthy();
      // Verify data was adapted correctly
      expect(userCard.data).toEqual({
        avatarUrl: githubApiResponse.avatar_url,
        name: githubApiResponse.name,
        bio: githubApiResponse.bio,
        publicRepos: githubApiResponse.public_repos,
        htmlUrl: githubApiResponse.html_url
      });
    });

    it('should transition from loading to error when error event follows loading', () => {
      // Arrange: First trigger loading
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      expect(container!.querySelector('loading-spinner')).toBeTruthy();
      
      // Act: Then trigger error
      searchInput!.dispatchEvent(new CustomEvent('error', {
        detail: 'Network error',
        bubbles: true
      }));
      
      // Assert: Loading should be gone, error should be present
      expect(container!.querySelector('loading-spinner')).toBeFalsy();
      expect(container!.querySelector('error-card')).toBeTruthy();
    });

    it('should transition from loading to success when user-info event follows loading', () => {
      // Arrange: First trigger loading
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      expect(container!.querySelector('loading-spinner')).toBeTruthy();
      
      // Act: Then trigger success
      searchInput!.dispatchEvent(new CustomEvent('user-info', {
        detail: {
          login: 'octocat',
          avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
          name: 'Octocat',
          bio: 'GitHub mascot',
          public_repos: 8,
          html_url: 'https://github.com/octocat'
        },
        bubbles: true,
        composed: true
      }));
      
      // Assert: Loading should be gone, user card should be present
      expect(container!.querySelector('loading-spinner')).toBeFalsy();
      expect(container!.querySelector('user-card')).toBeTruthy();
    });
  });
});
