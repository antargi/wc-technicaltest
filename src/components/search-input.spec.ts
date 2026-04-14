import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './search-input';

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function flushPromises(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('SearchInput', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    globalThis.fetch = fetchMock;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it('tras el debounce consulta perfil y métricas y emite eventos', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          username: 'octocat',
          name: 'Octocat',
          avatarUrl: 'https://example.com/a.png',
          bio: null,
          publicRepos: 1,
          followers: 2,
          profileUrl: 'https://github.com/octocat',
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          username: 'octocat',
          metrics: {
            totalStars: 3,
            followersToReposRatio: 2,
            lastPushDaysAgo: 0,
            topLanguage: 'TypeScript',
          },
        }),
      );

    const el = document.createElement('search-input');
    const userInfo = vi.fn();
    const metricsInfo = vi.fn();
    const searchEvt = vi.fn();
    el.addEventListener('user-info', userInfo);
    el.addEventListener('metrics-info', metricsInfo);
    el.addEventListener('search', searchEvt);
    document.body.append(el);

    const input = el.shadowRoot!.querySelector('input')!;
    input.value = 'octocat';
    input.dispatchEvent(new Event('input'));

    await vi.advanceTimersByTimeAsync(500);
    await flushPromises();

    expect(fetchMock).toHaveBeenCalled();
    expect(userInfo).toHaveBeenCalled();
    expect(metricsInfo).toHaveBeenCalled();
    expect(searchEvt).toHaveBeenCalled();
  });

  it('deshabilita el botón y marca aria-busy durante la carga', async () => {
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>(() => {
          /* never resolves */
        }),
    );

    const el = document.createElement('search-input');
    document.body.append(el);
    const input = el.shadowRoot!.querySelector('input')!;
    const button = el.shadowRoot!.querySelector('button')!;

    input.value = 'wait';
    input.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(500);
    await flushPromises();

    expect(button.disabled).toBe(true);
    expect(el.getAttribute('aria-busy')).toBe('true');
  });

  it('emite error cuando el perfil devuelve 404', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

    const el = document.createElement('search-input');
    const errorHandler = vi.fn();
    el.addEventListener('error', errorHandler);
    document.body.append(el);

    const input = el.shadowRoot!.querySelector('input')!;
    input.value = 'nope';
    input.dispatchEvent(new Event('input'));

    await vi.advanceTimersByTimeAsync(500);
    await flushPromises();

    expect(errorHandler).toHaveBeenCalled();
  });

  it('aborta la petición anterior al buscar otro usuario', async () => {
    let firstSignal: AbortSignal | undefined;
    let secondProfileSignal: AbortSignal | undefined;

    fetchMock.mockImplementation(
      (url: RequestInfo | URL, init?: RequestInit) => {
        const u = typeof url === 'string' ? url : url.toString();
        if (u.includes('/profiles/first')) {
          firstSignal = init?.signal;
          return new Promise<Response>(() => {});
        }
        if (u.includes('/profiles/second')) {
          secondProfileSignal = init?.signal;
          return Promise.resolve(
            jsonResponse({
              username: 'second',
              name: null,
              avatarUrl: 'https://x.test/a.png',
              bio: null,
              publicRepos: 0,
              followers: 0,
              profileUrl: 'https://github.com/second',
            }),
          );
        }
        if (u.includes('/metrics/second')) {
          return Promise.resolve(
            jsonResponse({
              username: 'second',
              metrics: {
                totalStars: 0,
                followersToReposRatio: 0,
                lastPushDaysAgo: null,
                topLanguage: null,
              },
            }),
          );
        }
        return Promise.reject(new Error(`unexpected url: ${u}`));
      },
    );

    const el = document.createElement('search-input');
    document.body.append(el);
    const input = el.shadowRoot!.querySelector('input')!;

    input.value = 'first';
    input.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(500);

    input.value = 'second';
    input.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(500);
    await flushPromises();

    expect(firstSignal).toBeDefined();
    expect(secondProfileSignal).toBeDefined();
    expect(firstSignal!.aborted).toBe(true);
    expect(secondProfileSignal!.aborted).toBe(false);
  });
});
