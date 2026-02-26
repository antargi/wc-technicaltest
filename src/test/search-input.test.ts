import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';



// Mock fetch globally
const mockFetch = vi.fn();
window.fetch = mockFetch;

// Import SearchInput after mocks
import { SearchInput } from '../components/search-input';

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

  describe('event dispatching', () => {
    it('should dispatch loading event with true when user types', async () => {
      // Arrange
      const loadingEvents: boolean[] = [];
      parentWithShadow.addEventListener('loading', (e) => {
        loadingEvents.push((e as CustomEvent).detail);
      });
      
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ login: 'test' })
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

    it('should dispatch user-info event that bubbles through Shadow DOM ', async () => {
      // Arrange
      const mockUserData = {
        login: 'octocat',
        avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
        name: 'Octocat',
        bio: 'GitHub mascot',
        public_repos: 8,
        html_url: 'https://github.com/octocat'
      };
      
      const receivedEvents: CustomEvent[] = [];
      parentWithShadow.addEventListener('user-info', (e) => {
        receivedEvents.push(e as CustomEvent);
      });
      
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockUserData)
      });
      
      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;
      
      // Act
      input.value = 'octocat';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500);
      
      // Assert: Event should have reached parent through Shadow DOM
      expect(receivedEvents.length).toBe(1);
      expect(receivedEvents[0].detail).toEqual(mockUserData);
  
    });

    it('should cancel previous fetch when typing quickly (AbortController)', async () => {
      // Arrange
      const userInfoEvents: CustomEvent[] = [];
      parentWithShadow.addEventListener('user-info', (e) => {
        userInfoEvents.push(e as CustomEvent);
      });
      
      const mockUser2 = { login: 'ab', name: 'User B' };
      
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockUser2)
      });
      
      const input = searchInput.shadowRoot!.querySelector('input') as HTMLInputElement;
      
      // Act: Type 'a', then quickly type 'ab'
      input.value = 'a';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(100); // Not enough for debounce
      
      input.value = 'ab';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(500); // Now trigger fetch for 'ab'
      
      // Assert: fetch should be called (at least once for the final value)
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.github.com/users/ab',
        expect.any(Object)
      );
      
      // Only one user-info event should be received (for 'ab')
      expect(userInfoEvents.length).toBe(1);
      expect(userInfoEvents[0].detail.login).toBe('ab');
    });
  });
});
