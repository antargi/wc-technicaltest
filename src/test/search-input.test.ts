import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock import.meta.env
vi.stubGlobal('import', {
  meta: {
    env: {
      VITE_API_URL: 'http://localhost:3000'
    }
  }
});

// Mock fetch globally
const mockFetch = vi.fn();
window.fetch = mockFetch;

// Import SearchInput after mocks
import { SearchInput } from '../components/search-input';

// ============================================
// TEST FIXTURES - BFF API RESPONSES
// ============================================

const FIXTURES = {
  // BFF Profile responses
  profile: {
    valid: {
      username: 'octocat',
      fullName: 'The Octocat',
      avatar: 'https://avatars.githubusercontent.com/u/583231?v=4',
      bio: 'GitHub mascot',
      publicRepos: 8,
      followers: 15000,
      profileUrl: 'https://github.com/octocat'
    },
    testUser: {
      username: 'test',
      fullName: 'Test User',
      avatar: 'https://example.com/avatar.jpg',
      bio: 'Test bio',
      publicRepos: 10,
      followers: 100,
      profileUrl: 'https://github.com/test'
    },
    userAB: {
      username: 'ab',
      fullName: 'User AB',
      avatar: 'https://example.com/ab.jpg',
      bio: 'Bio AB',
      publicRepos: 5,
      followers: 50,
      profileUrl: 'https://github.com/ab'
    }
  },

  // BFF Metrics responses
  metrics: {
    valid: {
      username: 'octocat',
      metrics: {
        totalStars: 21024,
        followersToReposRatio: 2739.6,
        lastPushDaysAgo: 12
      }
    },
    testUser: {
      username: 'test',
      metrics: {
        totalStars: 500,
        followersToReposRatio: 10,
        lastPushDaysAgo: 5
      }
    },
    userAB: {
      username: 'ab',
      metrics: {
        totalStars: 100,
        followersToReposRatio: 10,
        lastPushDaysAgo: 3
      }
    }
  },

  // BFF Error responses
  error: {
    notFound: {
      statusCode: 404,
      message: 'User "nonexistent" not found',
      code: 'USER_NOT_FOUND',
      timestamp: '2024-01-15T18:32:45.123Z'
    },
    rateLimit: {
      statusCode: 429,
      message: 'API rate limit exceeded',
      code: 'RATE_LIMIT_EXCEEDED',
      timestamp: '2024-01-15T18:32:45.123Z'
    }
  }
};

// ============================================
// TEST FIXTURES - EXPECTED RESULTS
// ============================================

const EXPECTED = {
  events: {
    userInfo: {
      username: 'octocat',
      totalStars: 21024
    },
    error: {
      notFoundMessage: 'El usuario no fue encontrado.'
    }
  },
  endpoints: {
    profiles: (username: string) => `http://localhost:3000/profiles/${username}`,
    metrics: (username: string) => `http://localhost:3000/metrics/${username}`
  }
};

// ============================================
// TEST SUITE
// ============================================

describe('SearchInput', () => {
  let searchInput: SearchInput;
  let parentWithShadow: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    // Create a parent with Shadow DOM to simulate the real scenario
    parentWithShadow = document.createElement('div');
    parentWithShadow.attachShadow({ mode: 'open' });

    // Create search-input and append to shadow DOM
    searchInput = document.createElement('search-input') as SearchInput;
    parentWithShadow.shadowRoot!.appendChild(searchInput);
    document.body.appendChild(parentWithShadow);
  });

  afterEach(() => {
    vi.useRealTimers();
    parentWithShadow.remove();
    vi.clearAllMocks();
  });

  // ============================================
  // TEST 1: Loading event dispatch
  // ============================================
  describe('loading event dispatch', () => {
    it('should dispatch loading event with true when user types', async () => {
      // Arrange
      const loadingEvents: boolean[] = [];
      parentWithShadow.addEventListener('loading', (e) => {
        loadingEvents.push((e as CustomEvent).detail);
      });

      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(FIXTURES.profile.valid)
      });

      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;

      // Act
      input.value = 'testuser';
      input.dispatchEvent(new Event('input'));

      // Wait for debounce
      await vi.advanceTimersByTimeAsync(500);

      // Assert
      expect(loadingEvents).toContain(true);
    });
  });

  // ============================================
  // TEST 2: User info event with BFF format
  // ============================================
  describe('user-info event with BFF data format', () => {
    it('should dispatch user-info event with composed: true', async () => {
      // Arrange
      // Listen directly on searchInput where event is dispatched
      const receivedEvents: CustomEvent[] = [];
      searchInput.addEventListener('user-info', (e) => {
        receivedEvents.push(e as CustomEvent);
      });

      // Mock two calls: profiles and metrics
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.profile.valid)
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.metrics.valid)
        });

      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;

      // Act
      input.value = 'octocat';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500);

      // Wait for all promises to settle
      await vi.runAllTimersAsync();
      await Promise.resolve();

      // Assert: Event should be dispatched with correct data
      expect(receivedEvents.length).toBe(1);
      expect(receivedEvents[0].detail.username).toBe(EXPECTED.events.userInfo.username);
      expect(receivedEvents[0].detail.metrics.totalStars).toBe(EXPECTED.events.userInfo.totalStars);
    });
  });

  // ============================================
  // TEST 3: Error event dispatch
  // ============================================
  describe('error event dispatch', () => {
    it('should dispatch error event when profile fetch fails', async () => {
      // Arrange
      const receivedEvents: CustomEvent[] = [];
      // Listen directly on searchInput (inside its shadow DOM)
      searchInput.addEventListener('error', (e) => {
        receivedEvents.push(e as unknown as CustomEvent);
      });

      // Mock error response from BFF for profile (first call)
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
          json: () => Promise.resolve(FIXTURES.error.notFound)
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
          json: () => Promise.resolve(FIXTURES.error.notFound)
        });

      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;

      // Act
      input.value = 'nonexistentuser';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500);

      // Wait for promises to settle
      await Promise.resolve();
      await Promise.resolve();

      // Assert
      expect(receivedEvents.length).toBe(1);
      expect(receivedEvents[0].detail).toBe(EXPECTED.events.error.notFoundMessage);
    });
  });

  // ============================================
  // TEST 4: BFF endpoints calls
  // ============================================
  describe('BFF endpoints calls', () => {
    it('should call profiles and metrics endpoints when typing', async () => {
      // Arrange
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.profile.testUser)
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.metrics.testUser)
        });

      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;
      const username = 'testuser';

      // Act
      input.value = username;
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500);

      // Wait for all promises to settle
      await vi.runAllTimersAsync();
      await Promise.resolve();

      // Assert: Should call both BFF endpoints
      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenNthCalledWith(
        1,
        EXPECTED.endpoints.profiles(username),
        expect.any(Object)
      );
      expect(mockFetch).toHaveBeenNthCalledWith(
        2,
        EXPECTED.endpoints.metrics(username),
        expect.any(Object)
      );
    });
  });

  // ============================================
  // TEST 5: AbortController race condition
  // ============================================
  describe('AbortController race condition', () => {
    it('should cancel previous fetch when typing quickly', async () => {
      // Arrange
      // Listen directly on searchInput where event is dispatched
      const userInfoEvents: CustomEvent[] = [];
      searchInput.addEventListener('user-info', (e) => {
        userInfoEvents.push(e as CustomEvent);
      });

      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.profile.userAB)
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(FIXTURES.metrics.userAB)
        });

      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;

      // Act: Type 'a', then quickly type 'ab'
      input.value = 'a';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(100); // Not enough for debounce

      input.value = 'ab';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500); // Now trigger fetch for 'ab'

      // Wait for all promises to settle
      await vi.runAllTimersAsync();
      await Promise.resolve();

      // Assert: Should call fetch for the final value
      expect(mockFetch).toHaveBeenCalledWith(
        EXPECTED.endpoints.profiles('ab'),
        expect.any(Object)
      );

      // Only one user-info event should be received
      expect(userInfoEvents.length).toBe(1);
      expect(userInfoEvents[0].detail.username).toBe('ab');
    });
  });
});
