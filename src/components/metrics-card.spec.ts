import { afterEach, describe, expect, it } from 'vitest';
import './metrics-card';
import type { MetricsCard } from './metrics-card';

describe('MetricsCard', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('muestra lenguaje principal cuando viene en la respuesta', () => {
    const el = document.createElement('metrics-card') as MetricsCard;
    el.setState('ready', {
      username: 'octocat',
      metrics: {
        totalStars: 10,
        followersToReposRatio: 2.5,
        lastPushDaysAgo: 3,
        topLanguage: 'TypeScript',
      },
    });
    document.body.append(el);

    const text = el.shadowRoot!.textContent ?? '';
    expect(text).toContain('Lenguaje principal');
    expect(text).toContain('TypeScript');
  });

  it('muestra guión cuando no hay lenguaje principal', () => {
    const el = document.createElement('metrics-card') as MetricsCard;
    el.setState('ready', {
      username: 'solo',
      metrics: {
        totalStars: 0,
        followersToReposRatio: 0,
        lastPushDaysAgo: null,
        topLanguage: null,
      },
    });
    document.body.append(el);

    const text = el.shadowRoot!.textContent ?? '';
    expect(text).toMatch(/Lenguaje principal[\s\S]*—/);
  });
});
