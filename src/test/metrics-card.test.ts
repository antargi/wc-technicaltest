import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock app-card component
vi.mock('../components/app-card', () => ({
  AppCard: class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
  }
}));

// Import MetricsCard after mocks
import { MetricsCard, type MetricsData } from '../components/metrics-card';

// ============================================
// TEST FIXTURES - INPUT DATA
// ============================================

const FIXTURES = {
  // Basic test data for component availability
  basicValidData: {
    totalStars: 500,
    followersToReposRatio: 25.5,
    lastPushDaysAgo: 10,
  } as MetricsData,

  // Test data for popularity thresholds
  popularity: {
    low: { totalStars: 10, followersToReposRatio: 10, lastPushDaysAgo: 5 } as MetricsData,
    growing: { totalStars: 50, followersToReposRatio: 10, lastPushDaysAgo: 5 } as MetricsData,
    popular: { totalStars: 500, followersToReposRatio: 10, lastPushDaysAgo: 5 } as MetricsData,
    star: { totalStars: 1500, followersToReposRatio: 10, lastPushDaysAgo: 5 } as MetricsData,
  },

  // Test data for activity thresholds
  activity: {
    high: { totalStars: 100, followersToReposRatio: 10, lastPushDaysAgo: 3 } as MetricsData,
    medium: { totalStars: 100, followersToReposRatio: 10, lastPushDaysAgo: 15 } as MetricsData,
    slow: { totalStars: 100, followersToReposRatio: 10, lastPushDaysAgo: 45 } as MetricsData,
    low: { totalStars: 100, followersToReposRatio: 10, lastPushDaysAgo: 90 } as MetricsData,
  },
};

// ============================================
// TEST FIXTURES - EXPECTED RESULTS
// ============================================

const EXPECTED = {
  // Expected popularity results
  popularity: {
    low: { label: 'Poco popular', class: 'popularity-low' },
    growing: { label: 'De camino', class: 'popularity-growing' },
    popular: { label: 'Popular', class: 'popularity-popular' },
    star: { label: 'Estrella', class: 'popularity-star' },
  },

  // Expected activity results
  activity: {
    high: { label: 'Activo esta semana', class: 'activity-high' },
    medium: { label: 'Activo', class: 'activity-medium' },
    slow: { label: 'Poco activo', class: 'activity-slow' },
    low: { label: 'Inactivo', class: 'activity-low' },
  },

  // Component structure expectations
  component: {
    metricItemsCount: 3,
  },
};

// ============================================
// TEST SUITE
// ============================================

describe('MetricsCard', () => {
  let metricsCard: MetricsCard;

  beforeEach(() => {
    metricsCard = document.createElement('metrics-card') as MetricsCard;
    document.body.appendChild(metricsCard);
  });

  afterEach(() => {
    metricsCard.remove();
  });

  // ============================================
  // TEST 1: Component availability
  // ============================================
  describe('component availability', () => {
    it('should create and render the component with provided data', () => {
      // Act
      metricsCard.data = FIXTURES.basicValidData;

      // Assert
      expect(metricsCard.shadowRoot).toBeTruthy();
      expect(metricsCard.shadowRoot!.querySelector('.metrics-container')).toBeTruthy();
      expect(metricsCard.shadowRoot!.querySelectorAll('.metric-item').length).toBe(
        EXPECTED.component.metricItemsCount
      );
    });

    it('should render empty when no data is provided', () => {
      // Act
      metricsCard.data = undefined;

      // Assert
      expect(metricsCard.shadowRoot!.innerHTML).toBe('');
    });
  });

  // ============================================
  // TEST 2: Popularity tags change based on stars
  // ============================================
  describe('popularity tags based on total stars', () => {
    const testCases = [
      { input: FIXTURES.popularity.low, expected: EXPECTED.popularity.low },
      { input: FIXTURES.popularity.growing, expected: EXPECTED.popularity.growing },
      { input: FIXTURES.popularity.popular, expected: EXPECTED.popularity.popular },
      { input: FIXTURES.popularity.star, expected: EXPECTED.popularity.star },
    ];

    testCases.forEach(({ input, expected }) => {
      it(`should display "${expected.label}" for ${input.totalStars} stars`, () => {
        // Act
        metricsCard.data = input;

        // Assert
        const popularityItem = metricsCard.shadowRoot!.querySelector(
          `.metric-item.${expected.class}`
        );
        expect(popularityItem).toBeTruthy();

        const statusBadge = popularityItem!.querySelector('.metric-status');
        expect(statusBadge!.textContent).toContain(expected.label);
      });
    });
  });

  // ============================================
  // TEST 3: Activity tags change based on days
  // ============================================
  describe('activity tags based on last push days', () => {
    const testCases = [
      { input: FIXTURES.activity.high, expected: EXPECTED.activity.high },
      { input: FIXTURES.activity.medium, expected: EXPECTED.activity.medium },
      { input: FIXTURES.activity.slow, expected: EXPECTED.activity.slow },
      { input: FIXTURES.activity.low, expected: EXPECTED.activity.low },
    ];

    testCases.forEach(({ input, expected }) => {
      it(`should display "${expected.label}" for ${input.lastPushDaysAgo} days since last push`, () => {
        // Act
        metricsCard.data = input;

        // Assert
        const activityItem = metricsCard.shadowRoot!.querySelector(
          `.metric-item.${expected.class}`
        );
        expect(activityItem).toBeTruthy();

        const statusBadge = activityItem!.querySelector('.metric-status');
        expect(statusBadge!.textContent).toContain(expected.label);
      });
    });
  });
});
