// ==========================================================================
// BETSONLY - Utility Helpers
// ==========================================================================

export function formatOdds(odds, format = 'decimal') {
  if (odds == null || isNaN(odds)) return '-';
  
  switch (format) {
    case 'decimal':
      return odds.toFixed(2);
    case 'american':
      if (odds >= 2.0) {
        return `+${Math.round((odds - 1) * 100)}`;
      } else {
        return `${Math.round(-100 / (odds - 1))}`;
      }
    case 'fractional':
      const numerator = Math.round((odds - 1) * 100);
      const denominator = 100;
      const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
      const divisor = gcd(numerator, denominator);
      return `${numerator / divisor}/${denominator / divisor}`;
    default:
      return odds.toFixed(2);
  }
}

export function parseOdds(oddsStr, format = 'decimal') {
  if (!oddsStr) return null;
  
  switch (format) {
    case 'decimal':
      return parseFloat(oddsStr);
    case 'american':
      const american = parseInt(oddsStr);
      if (american > 0) return (american / 100) + 1;
      return (100 / Math.abs(american)) + 1;
    case 'fractional':
      const [num, den] = oddsStr.split('/').map(Number);
      return (num / den) + 1;
    default:
      return parseFloat(oddsStr);
  }
}

export function formatPercent(value, decimals = 2) {
  if (value == null || isNaN(value)) return '-';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatCurrency(value, currency = 'AUD') {
  if (value == null || isNaN(value)) return '-';
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency, minimumFractionDigits: 2 }).format(value);
}

export function formatNumber(value, decimals = 0) {
  if (value == null || isNaN(value)) return '-';
  return new Intl.NumberFormat('en-AU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

export function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle(fn, limit) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function uniqueBy(array, key) {
  const seen = new Set();
  return array.filter(item => {
    const k = typeof key === 'function' ? key(item) : item[key];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function groupBy(array, key) {
  return array.reduce((groups, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    (groups[k] = groups[k] || []).push(item);
    return groups;
  }, {});
}

export function sortBy(array, key, direction = 'asc') {
  return [...array].sort((a, b) => {
    const aVal = typeof key === 'function' ? key(a) : a[key];
    const bVal = typeof key === 'function' ? key(b) : b[key];
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
}

export function calculateImpliedProbability(odds) {
  return odds > 0 ? 1 / odds : 0;
}

export function calculateOverround(oddsArray) {
  return oddsArray.reduce((sum, odds) => sum + calculateImpliedProbability(odds), 0);
}

export function calculateEdge(ourOdds, marketOdds) {
  const ourProb = calculateImpliedProbability(ourOdds);
  const marketProb = calculateImpliedProbability(marketOdds);
  return ((ourProb - marketProb) / marketProb) * 100;
}

export function kellyCriterion(probability, odds, fraction = 1.0) {
  const b = odds - 1;
  const p = probability;
  const q = 1 - p;
  const kelly = (b * p - q) / b;
  return Math.max(0, kelly * fraction);
}

export function calculateArbitrage(odds) {
  const impliedProbs = odds.map(o => 1 / o);
  const totalImplied = impliedProbs.reduce((a, b) => a + b, 0);
  
  if (totalImplied >= 1) return null;
  
  const stakes = impliedProbs.map(p => p / totalImplied);
  const profit = (1 - totalImplied) * 100;
  
  return { stakes, profit, totalImplied };
}

export function formatTimeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  
  if (diff < 1000) return 'Just now';
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export function generateId(prefix = '') {
  return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function isEmpty(obj) {
  if (obj == null) return true;
  if (Array.isArray(obj)) return obj.length === 0;
  if (typeof obj === 'object') return Object.keys(obj).length === 0;
  return false;
}

export function pick(obj, keys) {
  return keys.reduce((acc, key) => {
    if (key in obj) acc[key] = obj[key];
    return acc;
  }, {});
}

export function omit(obj, keys) {
  const keySet = new Set(keys);
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !keySet.has(k)));
}

export function retry(fn, retries = 3, delay = 1000) {
  return fn().catch(err => {
    if (retries <= 0) throw err;
    return new Promise(r => setTimeout(r, delay))
      .then(() => retry(fn, retries - 1, delay * 2));
  });
}

export function timeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms))
  ]);
}