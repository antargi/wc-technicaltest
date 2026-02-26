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

vi.mock('../components/metrics-card', () => ({
  MetricsCard: class extends HTMLElement {
    data: any = null;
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

// ============================================
// TEST FIXTURES - BFF API DATA
// ============================================

const FIXTURES = {
  // Complete BFF user data with profile and metrics
  bffUserData: {
    octocat: {
      username: 'octocat',
      fullName: 'The Octocat',
      avatar: 'https://avatars.githubusercontent.com/u/583231?v=4',
      bio: 'GitHub mascot',
      publicRepos: 8,
      followers: 15000,
      profileUrl: 'https://github.com/octocat',
      metrics: {
        totalStars: 21024,
        followersToReposRatio: 2739.6,
        lastPushDaysAgo: 12
      }
    },
    testUser: {
      username: 'testuser',
      fullName: 'Test User',
      avatar: 'https://example.com/avatar.jpg',
      bio: 'Test bio',
      publicRepos: 10,
      followers: 100,
      profileUrl: 'https://github.com/testuser',
      metrics: {
        totalStars: 1500,
        followersToReposRatio: 1875,
        lastPushDaysAgo: 5
      }
    }
  },

  // Error messages
  error: {
    notFound: 'User not found',
    networkError: 'Network error'
  }
};

// ============================================
// TEST FIXTURES - EXPECTED RESULTS
// ============================================

const EXPECTED = {
  components: {
    userCard: 'user-card',
    metricsCard: 'metrics-card',
    errorCard: 'error-card',
    loadingSpinner: 'loading-spinner'
  },
  data: {
    octocatUsername: 'octocat',
    octocatTotalStars: 21024
  }
};

// ============================================
// TEST SUITE
// ============================================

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

  // ============================================
  // TEST 1: Loading state
  // ============================================
  describe('loading state', () => {
    it('should render loading spinner when receiving loading event with true', () => {
      // Act: Dispatch loading event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const spinner = container!.querySelector(EXPECTED.components.loadingSpinner);
      expect(spinner).toBeTruthy();
    });
  });

  // ============================================
  // TEST 2: Error state
  // ============================================
  describe('error state', () => {
    it('should render error card when receiving error event from search-input', () => {
      // Arrange
      const errorMessage = FIXTURES.error.notFound;
      
      // Act: Dispatch error event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('error', {
        detail: errorMessage,
        bubbles: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const errorCard = container!.querySelector(EXPECTED.components.errorCard) as any;
      expect(errorCard).toBeTruthy();
      expect(errorCard.error).toBe(errorMessage);
    });
  });

  // ============================================
  // TEST 3: Success state with BFF data
  // ============================================
  describe('success state with BFF data format', () => {
    it('should render user card and metrics card when receiving user-info event', () => {
      // Arrange: Data in new BFF format (profile + metrics)
      const bffUserData = FIXTURES.bffUserData.octocat;
      
      // Act: Dispatch user-info event as search-input would do
      searchInput!.dispatchEvent(new CustomEvent('user-info', {
        detail: bffUserData,
        bubbles: true,
        composed: true
      }));
      
      // Assert
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      const userCard = container!.querySelector(EXPECTED.components.userCard) as any;
      const metricsCard = container!.querySelector(EXPECTED.components.metricsCard) as any;
      
      expect(userCard).toBeTruthy();
      expect(metricsCard).toBeTruthy();
      
      // Verify data was passed correctly
      expect(userCard.data).toBeTruthy();
      expect(metricsCard.data).toEqual({
        totalStars: EXPECTED.data.octocatTotalStars,
        followersToReposRatio: bffUserData.metrics.followersToReposRatio,
        lastPushDaysAgo: bffUserData.metrics.lastPushDaysAgo
      });
    });
  });

  // ============================================
  // TEST 4: State transition loading -> error
  // ============================================
  describe('state transition loading to error', () => {
    it('should transition from loading to error when error event follows loading', () => {
      // Arrange: First trigger loading
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      expect(container!.querySelector(EXPECTED.components.loadingSpinner)).toBeTruthy();
      
      // Act: Then trigger error
      searchInput!.dispatchEvent(new CustomEvent('error', {
        detail: FIXTURES.error.networkError,
        bubbles: true
      }));
      
      // Assert: Loading should be gone, error should be present
      expect(container!.querySelector(EXPECTED.components.loadingSpinner)).toBeFalsy();
      expect(container!.querySelector(EXPECTED.components.errorCard)).toBeTruthy();
    });
  });

  // ============================================
  // TEST 5: State transition loading -> success
  // ============================================
  describe('state transition loading to success', () => {
    it('should transition from loading to success when user-info event follows loading', () => {
      // Arrange: First trigger loading
      searchInput!.dispatchEvent(new CustomEvent('loading', {
        detail: true,
        bubbles: true
      }));
      const container = dashboard.shadowRoot!.querySelector('#cardsContainer');
      expect(container!.querySelector(EXPECTED.components.loadingSpinner)).toBeTruthy();
      
      // Act: Then trigger success with BFF format
      searchInput!.dispatchEvent(new CustomEvent('user-info', {
        detail: FIXTURES.bffUserData.testUser,
        bubbles: true,
        composed: true
      }));
      
      // Assert: Loading should be gone, user card and metrics should be present
      expect(container!.querySelector(EXPECTED.components.loadingSpinner)).toBeFalsy();
      expect(container!.querySelector(EXPECTED.components.userCard)).toBeTruthy();
      expect(container!.querySelector(EXPECTED.components.metricsCard)).toBeTruthy();
    });
  });
});
