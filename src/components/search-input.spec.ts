import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import './search-input';

describe('SearchInput', () => {
  let element: HTMLElement;

  beforeEach(() => {
    element = document.createElement('search-input');
    document.body.appendChild(element);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('should render input and button', () => {
    const input = element.shadowRoot!.querySelector('input');
    const button = element.shadowRoot!.querySelector('button');

    expect(input).not.toBeNull();
    expect(button).not.toBeNull();
    expect(button!.textContent).toContain('Buscar');
  });

  it('should have accessible attributes', () => {
    const input = element.shadowRoot!.querySelector('input');
    const button = element.shadowRoot!.querySelector('button');
    const wrapper = element.shadowRoot!.querySelector('[role="search"]');

    expect(input!.getAttribute('aria-label')).toBe('Nombre de usuario de GitHub');
    expect(button!.getAttribute('aria-label')).toBe('Buscar usuario');
    expect(wrapper).not.toBeNull();
  });

  it('should disable button and input while loading', async () => {
    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;

    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () => new Promise(() => {}), // never resolves — stays loading
    );

    input.value = 'octocat';
    button.click();

    await vi.waitFor(() => {
      expect(button.disabled).toBe(true);
      expect(input.disabled).toBe(true);
      expect(button.textContent).toBe('Buscando...');
    });
  });

  it('should dispatch profile-loaded on successful search', async () => {
    const mockProfile = {
      username: 'octocat',
      name: 'The Octocat',
      avatarUrl: 'https://example.com/avatar.png',
      bio: null,
      publicRepos: 8,
      followers: 100,
      profileUrl: 'https://github.com/octocat',
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProfile),
    } as Response);

    const handler = vi.fn();
    element.addEventListener('profile-loaded', handler);

    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;
    input.value = 'octocat';
    button.click();

    await vi.waitFor(() => {
      expect(handler).toHaveBeenCalledOnce();
      expect(handler.mock.calls[0][0].detail.username).toBe('octocat');
    });
  });

  it('should dispatch error on failed search', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: 'Not found' }),
    } as Response);

    const handler = vi.fn();
    element.addEventListener('error', handler);

    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;
    input.value = 'nonexistent';
    button.click();

    await vi.waitFor(() => {
      expect(handler).toHaveBeenCalledOnce();
      expect(handler.mock.calls[0][0].detail).toBe('Not found');
    });
  });

  it('should abort previous request on new search', async () => {
    const abortSpy = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      options?.signal?.addEventListener('abort', abortSpy);
      return new Promise(() => {});
    });

    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;

    input.value = 'first';
    button.click();

    // Wait for loading state
    await vi.waitFor(() => {
      expect(button.disabled).toBe(true);
    });

    // Force re-enable to simulate a new search
    (element as any).isLoading = false;
    button.disabled = false;
    input.disabled = false;

    input.value = 'second';
    button.click();

    expect(abortSpy).toHaveBeenCalledOnce();
  });

  it('should not search with empty input', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;
    input.value = '   ';
    button.click();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('should re-enable button after search completes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ username: 'test' }),
    } as Response);

    const input = element.shadowRoot!.querySelector('input')!;
    const button = element.shadowRoot!.querySelector('button')!;
    input.value = 'test';
    button.click();

    await vi.waitFor(() => {
      expect(button.disabled).toBe(false);
      expect(button.textContent).toBe('Buscar');
    });
  });
});