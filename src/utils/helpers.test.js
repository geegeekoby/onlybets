import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  formatOdds, parseOdds, formatPercent, formatCurrency, formatNumber,
  debounce, throttle, clamp, randomBetween, randomInt,
  shuffle, uniqueBy, groupBy, sortBy,
  calculateImpliedProbability, calculateOverround, calculateEdge,
  kellyCriterion, calculateArbitrage,
  formatTimeAgo, generateId, deepClone, isEmpty,
  pick, omit, retry, timeout
} from '../src/utils/helpers.js';

describe('helpers', () => {
  describe('formatOdds', () => {
    it('formats decimal odds correctly', () => {
      expect(formatOdds(2.5)).toBe('2.50');
      expect(formatOdds(1.5)).toBe('1.50');
      expect(formatOdds(10)).toBe('10.00');
    });

    it('formats american odds correctly', () => {
      expect(formatOdds(2.0, 'american')).toBe('+100');
      expect(formatOdds(1.5, 'american')).toBe('-200');
      expect(formatOdds(3.0, 'american')).toBe('+200');
    });

    it('formats fractional odds correctly', () => {
      expect(formatOdds(2.0, 'fractional')).toBe('1/1');
      expect(formatOdds(1.5, 'fractional')).toBe('1/2');
      expect(formatOdds(3.0, 'fractional')).toBe('2/1');
    });

    it('handles null/undefined', () => {
      expect(formatOdds(null)).toBe('-');
      expect(formatOdds(undefined)).toBe('-');
      expect(formatOdds(NaN)).toBe('-');
    });
  });

  describe('parseOdds', () => {
    it('parses decimal odds', () => {
      expect(parseOdds('2.50')).toBe(2.5);
      expect(parseOdds('1.50')).toBe(1.5);
    });

    it('parses american odds', () => {
      expect(parseOdds('+100', 'american')).toBe(2.0);
      expect(parseOdds('-200', 'american')).toBe(1.5);
    });

    it('parses fractional odds', () => {
      expect(parseOdds('1/1', 'fractional')).toBe(2.0);
      expect(parseOdds('1/2', 'fractional')).toBe(1.5);
      expect(parseOdds('2/1', 'fractional')).toBe(3.0);
    });
  });

  describe('formatPercent', () => {
    it('formats positive percentages', () => {
      expect(formatPercent(5.5)).toBe('+5.50%');
      expect(formatPercent(0)).toBe('+0.00%');
    });

    it('formats negative percentages', () => {
      expect(formatPercent(-3.2)).toBe('-3.20%');
    });

    it('handles null/undefined', () => {
      expect(formatPercent(null)).toBe('-');
      expect(formatPercent(undefined)).toBe('-');
    });
  });

  describe('formatCurrency', () => {
    it('formats AUD correctly', () => {
      expect(formatCurrency(100)).toBe('$100.00');
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('handles null/undefined', () => {
      expect(formatCurrency(null)).toBe('-');
      expect(formatCurrency(undefined)).toBe('-');
    });
  });

  describe('formatNumber', () => {
    it('formats numbers with commas', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
    });

    it('handles decimals', () => {
      expect(formatNumber(1234.56, 2)).toBe('1,234.56');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('delays function execution', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      debounced();
      expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('only calls once for multiple rapid calls', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      debounced();
      debounced();
      debounced();
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('throttle', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('limits function calls', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);
      throttled();
      throttled();
      throttled();
      expect(fn).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(100);
      throttled();
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('clamp', () => {
    it('clamps value to range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });
  });

  describe('randomBetween', () => {
    it('generates number in range', () => {
      const val = randomBetween(0, 10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(10);
    });
  });

  describe('randomInt', () => {
    it('generates integer in range', () => {
      const val = randomInt(0, 10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(10);
      expect(Number.isInteger(val)).toBe(true);
    });
  });

  describe('shuffle', () => {
    it('shuffles array', () => {
      const arr = [1, 2, 3, 4, 5];
      const shuffled = shuffle(arr);
      expect(shuffled).toHaveLength(5);
      expect(shuffled).toEqual(expect.arrayContaining([1, 2, 3, 4, 5]));
    });

    it('does not modify original array', () => {
      const arr = [1, 2, 3, 4, 5];
      shuffle(arr);
      expect(arr).toEqual([1, 2, 3, 4, 5]);
    });
  });

  describe('uniqueBy', () => {
    it('removes duplicates by key', () => {
      const arr = [{ id: 1 }, { id: 2 }, { id: 1 }, { id: 3 }];
      const unique = uniqueBy(arr, 'id');
      expect(unique).toHaveLength(3);
    });

    it('works with function key', () => {
      const arr = [1, 2, 3, 4];
      const unique = uniqueBy(arr, x => x % 2);
      expect(unique).toHaveLength(2);
    });
  });

  describe('groupBy', () => {
    it('groups array by key', () => {
      const arr = [{ type: 'a', v: 1 }, { type: 'b', v: 2 }, { type: 'a', v: 3 }];
      const grouped = groupBy(arr, 'type');
      expect(grouped.a).toHaveLength(2);
      expect(grouped.b).toHaveLength(1);
    });
  });

  describe('sortBy', () => {
    it('sorts by key ascending', () => {
      const arr = [{ v: 3 }, { v: 1 }, { v: 2 }];
      const sorted = sortBy(arr, 'v', 'asc');
      expect(sorted.map(x => x.v)).toEqual([1, 2, 3]);
    });

    it('sorts by key descending', () => {
      const arr = [{ v: 3 }, { v: 1 }, { v: 2 }];
      const sorted = sortBy(arr, 'v', 'desc');
      expect(sorted.map(x => x.v)).toEqual([3, 2, 1]);
    });
  });

  describe('calculateImpliedProbability', () => {
    it('calculates implied probability', () => {
      expect(calculateImpliedProbability(2.0)).toBe(0.5);
      expect(calculateImpliedProbability(1.5)).toBeCloseTo(0.6667, 3);
      expect(calculateImpliedProbability(10)).toBe(0.1);
    });

    it('handles zero/negative', () => {
      expect(calculateImpliedProbability(0)).toBe(0);
      expect(calculateImpliedProbability(-1)).toBe(0);
    });
  });

  describe('calculateOverround', () => {
    it('calculates overround', () => {
      expect(calculateOverround([2.0, 2.0])).toBe(1.0); // 100% = fair
      expect(calculateOverround([1.9, 1.9])).toBeCloseTo(1.0526, 3); // 5.26% overround
    });
  });

  describe('calculateEdge', () => {
    it('calculates edge', () => {
      expect(calculateEdge(2.1, 2.0)).toBeCloseTo(2.38, 1);
    });
  });

  describe('kellyCriterion', () => {
    it('calculates Kelly stake', () => {
      expect(kellyCriterion(0.6, 2.0, 1.0)).toBe(0.2);
      expect(kellyCriterion(0.55, 2.0, 0.5)).toBeCloseTo(0.025, 3);
    });

    it('returns 0 for negative edge', () => {
      expect(kellyCriterion(0.4, 2.0)).toBe(0);
    });
  });

  describe('calculateArbitrage', () => {
    it('detects arbitrage', () => {
      const result = calculateArbitrage([2.1, 2.1]);
      expect(result).not.toBeNull();
      expect(result.profit).toBeCloseTo(4.76, 1);
    });

    it('returns null for no arbitrage', () => {
      expect(calculateArbitrage([1.9, 1.9])).toBeNull();
    });

    it('calculates stakes correctly', () => {
      const result = calculateArbitrage([2.0, 2.0]);
      expect(result.stakes[0] + result.stakes[1]).toBe(1.0);
    });
  });

  describe('formatTimeAgo', () => {
    it('formats recent times', () => {
      const now = Date.now();
      expect(formatTimeAgo(now - 500)).toBe('Just now');
      expect(formatTimeAgo(now - 30000)).toBe('30s ago');
      expect(formatTimeAgo(now - 120000)).toBe('2m ago');
      expect(formatTimeAgo(now - 3600000)).toBe('1h ago');
      expect(formatTimeAgo(now - 86400000)).toBe('1d ago');
    });
  });

  describe('generateId', () => {
    it('generates unique IDs', () => {
      const id1 = generateId('test-');
      const id2 = generateId('test-');
      expect(id1).toMatch(/^test-\d+-[a-z0-9]{9}$/);
      expect(id1).not.toBe(id2);
    });
  });

  describe('deepClone', () => {
    it('deep clones objects', () => {
      const obj = { a: 1, b: { c: 2 } };
      const clone = deepClone(obj);
      expect(clone).toEqual(obj);
      expect(clone).not.toBe(obj);
      expect(clone.b).not.toBe(obj.b);
    });
  });

  describe('isEmpty', () => {
    it('checks emptiness', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty({})).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({ a: 1 })).toBe(false);
      expect(isEmpty([1])).toBe(false);
    });
  });

  describe('pick', () => {
    it('picks keys from object', () => {
      const obj = { a: 1, b: 2, c: 3 };
      expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
    });
  });

  describe('omit', () => {
    it('omits keys from object', () => {
      const obj = { a: 1, b: 2, c: 3 };
      expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
    });
  });

  describe('retry', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('retries on failure', async () => {
      let attempts = 0;
      const fn = vi.fn().mockRejectedValueOnce(new Error('fail')).mockResolvedValue('success');
      const result = await retry(fn, 2, 10);
      expect(result).toBe('success');
    });

    it('throws after max retries', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));
      await expect(retry(fn, 2, 10)).rejects.toThrow('fail');
    });
  });

  describe('timeout', () => {
    it('resolves if promise resolves in time', async () => {
      const promise = Promise.resolve('success');
      await expect(timeout(promise, 1000)).resolves.toBe('success');
    });

    it('rejects if promise times out', async () => {
      const promise = new Promise(r => setTimeout(r, 2000));
      await expect(timeout(promise, 100)).rejects.toThrow('Timeout');
    });
  });
});