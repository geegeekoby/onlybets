// utils/event-emitter.js
// ==========================================================================
// BETSONLY - Event Emitter
// ==========================================================================

export class EventEmitter {
  constructor() {
    this.events = new Map();
    this.onceEvents = new Map();
  }
  
  on(event, listener) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event).add(listener);
    return this;
  }
  
  once(event, listener) {
    if (!this.onceEvents.has(event)) {
      this.onceEvents.set(event, new Set());
    }
    this.onceEvents.get(event).add(listener);
    return this;
  }
  
  off(event, listener) {
    if (this.events.has(event)) {
      this.events.get(event).delete(listener);
    }
    if (this.onceEvents.has(event)) {
      this.onceEvents.get(event).delete(listener);
    }
    return this;
  }
  
  emit(event, ...args) {
    if (this.events.has(event)) {
      this.events.get(event).forEach(listener => {
        try { listener(...args); } catch (e) { console.error(`Error in event listener for ${event}:`, e); }
      });
    }
    if (this.onceEvents.has(event)) {
      this.onceEvents.get(event).forEach(listener => {
        try { listener(...args); } catch (e) { console.error(`Error in once listener for ${event}:`, e); }
      });
      this.onceEvents.get(event).clear();
    }
    return this;
  }
  
  removeAllListeners(event) {
    if (event) {
      this.events.delete(event);
      this.onceEvents.delete(event);
    } else {
      this.events.clear();
      this.onceEvents.clear();
    }
    return this;
  }
  
  listenerCount(event) {
    return (this.events.get(event)?.size || 0) + (this.onceEvents.get(event)?.size || 0);
  }
}

// utils/constants.js
// ==========================================================================
// BETSONLY - Constants
// ==========================================================================

export const STORAGE_KEYS = {
  PREFERENCES: 'bets-only-preferences',
  BET_SLIP: 'bets-only-bet-slip',
  SWARM_CONFIG: 'bets-only-swarm-config',
  ODDS_CACHE: 'bets-only-odds-cache'
};

export const BOOKMAKERS = [
  { id: 'tab', name: 'TAB', color: '#0066cc', logo: '🏛️', api: 'https://api.tab.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
  { id: 'sportsbet', name: 'Sportsbet', color: '#e60012', logo: '🏃', api: 'https://api.sportsbet.com.au', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer', 'anytime_tryscorer', 'player_props'] },
  { id: 'ladbrokes', name: 'Ladbrokes', color: '#ff6600', logo: '🎯', api: 'https://api.ladbrokes.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'same_game_multi'] },
  { id: 'neds', name: 'Neds', color: '#00a651', logo: '🏇', api: 'https://api.neds.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
  { id: 'bet365', name: 'bet365', color: '#0073b7', logo: '🌐', api: 'https://api.bet365.com', markets: ['match_result', 'both_teams_to_score', 'over_under', 'asian_handicap', 'correct_score', 'first_goalscorer', 'player_shots', 'player_cards'] },
  { id: 'unibet', name: 'Unibet', color: '#00b3e6', logo: '🎲', api: 'https://api.unibet.com', markets: ['match_winner', 'handicap', 'totals', 'half_time_full_time', 'draw_no_bet', 'double_chance'] },
  { id: 'pointsbet', name: 'PointsBet', color: '#6c2dc7', logo: '📊', api: 'https://api.pointsbet.com', markets: ['spread', 'total', 'moneyline', 'player_points', 'player_rebounds', 'player_assists'] },
  { id: 'bluebet', name: 'BlueBet', color: '#0033a0', logo: '🔷', api: 'https://api.bluebet.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4'] },
  { id: 'playup', name: 'PlayUp', color: '#00c851', logo: '📱', api: 'https://api.playup.com', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer'] },
  { id: 'betfair', name: 'Betfair Exchange', color: '#ffd200', logo: '🔄', api: 'https://api.betfair.com', markets: ['back', 'lay', 'exchange'] }
];

export const SPORTS = [
  { id: 'soccer', name: 'Soccer', icon: '⚽', leagues: ['A-League', 'Premier League', 'Champions League', 'La Liga', 'Bundesliga', 'Serie A', 'Ligue 1', 'World Cup', 'Euros'] },
  { id: 'afl', name: 'AFL', icon: '🏈', leagues: ['AFL', 'AFLW', 'VFL', 'SANFL', 'WAFL'] },
  { id: 'rugby-league', name: 'Rugby League', icon: '🏉', leagues: ['NRL', 'Super League', 'State of Origin', 'World Cup'] },
  { id: 'rugby-union', name: 'Rugby Union', icon: '🏉', leagues: ['Super Rugby', 'Wallabies', 'All Blacks', 'Springboks', 'World Cup', 'Six Nations', 'Rugby Championship'] },
  { id: 'basketball', name: 'Basketball', icon: '🏀', leagues: ['NBA', 'NBL', 'WNBL', 'EuroLeague', 'NCAA', 'FIBA World Cup'] },
  { id: 'tennis', name: 'Tennis', icon: '🎾', leagues: ['ATP', 'WTA', 'Grand Slams', 'Davis Cup', 'Billie Jean King Cup'] },
  { id: 'cricket', name: 'Cricket', icon: '🏏', leagues: ['Big Bash', 'IPL', 'The Hundred', 'Test Cricket', 'ODI', 'T20 World Cup'] },
  { id: 'racing', name: 'Racing', icon: '🏇', leagues: ['Thoroughbred', 'Harness', 'Greyhounds', 'Melbourne Cup', 'Cox Plate', 'Golden Slipper'] },
  { id: 'golf', name: 'Golf', icon: '⛳', leagues: ['PGA Tour', 'European Tour', 'LPGA', 'Majors', 'LIV Golf'] },
  { id: 'boxing', name: 'Boxing', icon: '🥊', leagues: ['Heavyweight', 'Lightweight', 'Welterweight', 'Title Fights'] },
  { id: 'mma', name: 'MMA/UFC', icon: '🥋', leagues: ['UFC', 'Bellator', 'PFL', 'ONE Championship'] },
  { id: 'american-football', name: 'American Football', icon: '🏈', leagues: ['NFL', 'NCAA', 'Super Bowl'] },
  { id: 'baseball', name: 'Baseball', icon: '⚾', leagues: ['MLB', 'NPB', 'KBO', 'World Series'] },
  { id: 'hockey', name: 'Ice Hockey', icon: '🏒', leagues: ['NHL', 'KHL', 'SHL', 'World Championship', 'Stanley Cup'] },
  { id: 'esports', name: 'Esports', icon: '🎮', leagues: ['LoL', 'CS2', 'Dota 2', 'Valorant', 'Overwatch 2'] }
];

export const MARKET_TYPES = [
  // Match markets
  { id: 'head_to_head', name: 'Head to Head', category: 'match', description: 'Winner of the match (including draw)' },
  { id: 'match_winner', name: 'Match Winner', category: 'match', description: 'Winner of the match' },
  { id: 'double_chance', name: 'Double Chance', category: 'match', description: 'Two of three outcomes' },
  { id: 'draw_no_bet', name: 'Draw No Bet', category: 'match', description: 'Stake returned on draw' },
  { id: 'half_time_full_time', name: 'Half Time / Full Time', category: 'match', description: 'Result at both half and full time' },
  { id: 'correct_score', name: 'Correct Score', category: 'match', description: 'Exact final score' },
  { id: 'first_half_result', name: 'First Half Result', category: 'match', description: 'Result at half time' },
  
  // Line/Spread markets
  { id: 'line', name: 'Line / Spread', category: 'spread', description: 'Handicap betting' },
  { id: 'asian_handicap', name: 'Asian Handicap', category: 'spread', description: 'Asian handicap lines' },
  { id: 'alternative_lines', name: 'Alternative Lines', category: 'spread', description: 'Different handicap options' },
  
  // Totals markets
  { id: 'total', name: 'Total Points/Goals', category: 'totals', description: 'Over/Under total' },
  { id: 'team_total', name: 'Team Total', category: 'totals', description: 'Individual team total' },
  { id: 'first_half_total', name: 'First Half Total', category: 'totals', description: 'First half total' },
  { id: 'alternative_totals', name: 'Alternative Totals', category: 'totals', description: 'Different total lines' },
  
  // Margin markets
  { id: 'winning_margin', name: 'Winning Margin', category: 'margin', description: 'Exact winning margin' },
  { id: 'margin_betting', name: 'Margin Betting', category: 'margin', description: 'Margin ranges' },
  
  // Player props
  { id: 'first_tryscorer', name: 'First Try Scorer', category: 'player', description: 'First player to score a try' },
  { id: 'anytime_tryscorer', name: 'Anytime Try Scorer', category: 'player', description: 'Player to score at any time' },
  { id: 'last_tryscorer', name: 'Last Try Scorer', category: 'player', description: 'Last player to score a try' },
  { id: 'player_points', name: 'Player Points', category: 'player', description: 'Total points by player' },
  { id: 'player_rebounds', name: 'Player Rebounds', category: 'player', description: 'Total rebounds by player' },
  { id: 'player_assists', name: 'Player Assists', category: 'player', description: 'Total assists by player' },
  { id: 'player_goals', name: 'Player Goals', category: 'player', description: 'Goals scored by player' },
  { id: 'player_shots', name: 'Player Shots', category: 'player', description: 'Shots by player' },
  { id: 'player_tackles', name: 'Player Tackles', category: 'player', description: 'Tackles by player' },
  { id: 'player_disposals', name: 'Player Disposals', category: 'player', description: 'Disposals (AFL)' },
  { id: 'player_meters', name: 'Player Run Metres', category: 'player', description: 'Running metres (NRL)' },
  { id: 'first_goalscorer', name: 'First Goalscorer', category: 'player', description: 'First player to score' },
  { id: 'anytime_goalscorer', name: 'Anytime Goalscorer', category: 'player', description: 'Player to score anytime' },
  { id: 'player_cards', name: 'Player Cards', category: 'player', description: 'Yellow/Red cards' },
  { id: 'player_centuries', name: 'Player Century', category: 'player', description: 'Player to score 100 (Cricket)' },
  { id: 'player_wickets', name: 'Player Wickets', category: 'player', description: 'Wickets taken by player' },
  
  // Exotic markets
  { id: 'exacta', name: 'Exacta', category: 'exotic', description: 'First two in exact order' },
  { id: 'quinella', name: 'Quinella', category: 'exotic', description: 'First two in any order' },
  { id: 'trifecta', name: 'Trifecta', category: 'exotic', description: 'First three in exact order' },
  { id: 'first4', name: 'First 4', category: 'exotic', description: 'First four in exact order' },
  { id: 'same_game_multi', name: 'Same Game Multi', category: 'exotic', description: 'Multiple selections from one game' },
  { id: 'multi', name: 'Multi Bet', category: 'exotic', description: 'Multiple events combined' },
  { id: 'boxed_trifecta', name: 'Boxed Trifecta', category: 'exotic', description: 'First three any order' },
  { id: 'boxed_first4', name: 'Boxed First 4', category: 'exotic', description: 'First four any order' },
  { id: 'flexi_bet', name: 'Flexi Bet', category: 'exotic', description: 'Percentage of full unit' },
  
  // Futures
  { id: 'premiership_winner', name: 'Premiership Winner', category: 'futures', description: 'Season champion' },
  { id: 'top_4', name: 'Top 4 Finish', category: 'futures', description: 'Finish in top 4' },
  { id: 'top_8', name: 'Top 8 Finish', category: 'futures', description: 'Finish in top 8' },
  { id: 'wooden_spoon', name: 'Wooden Spoon', category: 'futures', description: 'Finish last' },
  { id: 'brownlow_medal', name: 'Brownlow Medal', category: 'futures', description: 'AFL best and fairest' },
  { id: 'dally_m_medal', name: 'Dally M Medal', category: 'futures', description: 'NRL player of the year' },
  { id: 'coleman_medal', name: 'Coleman Medal', category: 'futures', description: 'AFL leading goalkicker' },
  { id: 'top_tryscorer', name: 'Top Try Scorer', category: 'futures', description: 'Season leading try scorer' },
  { id: 'mvps', name: 'MVP Awards', category: 'futures', description: 'League MVP' },
  { id: 'grand_final_winner', name: 'Grand Final Winner', category: 'futures', description: 'Grand final winner' },
  { id: 'origin_winner', name: 'State of Origin Winner', category: 'futures', description: 'Origin series winner' },
  
  // Racing
  { id: 'win', name: 'Win', category: 'racing', description: 'Horse to win' },
  { id: 'place', name: 'Place', category: 'racing', description: 'Horse to place (top 3)' },
  { id: 'each_way', name: 'Each Way', category: 'racing', description: 'Win + Place combined' },
  { id: 'win_place', name: 'Win/Place', category: 'racing', description: 'Separate win and place' }
];

export const ODDS_FORMATS = {
  decimal: { name: 'Decimal', example: '2.50', convert: (prob) => 1 / prob },
  american: { name: 'American', example: '+150', convert: (prob) => prob >= 0.5 ? -100 * prob / (1 - prob) : 100 * (1 - prob) / prob },
  fractional: { name: 'Fractional', example: '3/2', convert: (prob) => { const frac = (1 - prob) / prob; return `${Math.round(frac * 10) / 10}/1`; } }
};

export const SWARM_STRATEGIES = {
  'best-price': { name: 'Best Price', description: 'Route to single highest odds', icon: '🎯' },
  'arbitrage': { name: 'Arbitrage', description: 'Find risk-free profit opportunities', icon: '⚖️' },
  'value-betting': { name: 'Value Betting', description: 'Identify positive EV selections', icon: '💎' },
  'multi-book': { name: 'Multi-Book', description: 'Split stake across bookmakers', icon: '📚' }
};

export const REFRESH_INTERVALS = {
  live: 5000,      // 5 seconds for live
  pre_match: 30000, // 30 seconds for pre-match
  futures: 300000   // 5 minutes for futures
};

// utils/helpers.js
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

// services/odds-service.js
// ==========================================================================
// BETSONLY - Odds Service
// ==========================================================================

import { EventEmitter } from './event-emitter.js';
import { BOOKMAKERS, SPORTS, MARKET_TYPES, REFRESH_INTERVALS } from './constants.js';
import { 
  formatOdds, parseOdds, calculateImpliedProbability, calculateOverround, 
  calculateArbitrage, kellyCriterion, generateId, debounce, throttle, randomBetween 
} from './helpers.js';

export class OddsService extends EventEmitter {
  constructor() {
    super();
    this.bookmakers = new Map();
    this.markets = [];
    this.events = [];
    this.arbitrageOpportunities = [];
    this.lastUpdate = null;
    this.cache = new Map();
    this.subscriptions = new Map();
    this.isConnected = false;
    this.wsConnections = new Map();
    this.mockMode = true; // Set to false when real APIs available
  }
  
  async initialize(bookmakers) {
    bookmakers.forEach(b => this.bookmakers.set(b.id, { ...b, enabled: true, lastUpdate: null }));
    this.setupMockData();
    this.startPeriodicUpdates();
    this.emit('initialized');
  }
  
  setupMockData() {
    // Generate realistic mock data for development
    this.generateMockEvents();
    this.generateMockMarkets();
    this.findArbitrageOpportunities();
    this.emit('odds:updated', { markets: this.markets, events: this.events });
  }
  
  generateMockEvents() {
    const sports = SPORTS.map(s => s.id);
    const events = [];
    
    // Live events
    for (let i = 0; i < 15; i++) {
      const sport = sports[randomInt(0, sports.length - 1)];
      const sportInfo = SPORTS.find(s => s.id === sport);
      const league = sportInfo.leagues[randomInt(0, sportInfo.leagues.length - 1)];
      
      events.push({
        id: generateId('evt-'),
        sport,
        league,
        homeTeam: this.getRandomTeam(sport, 'home'),
        awayTeam: this.getRandomTeam(sport, 'away'),
        homeScore: randomInt(0, 3),
        awayScore: randomInt(0, 3),
        status: 'live',
        startTime: new Date(Date.now() - randomBetween(0, 7200000)).toISOString(),
        timeRemaining: this.getTimeRemaining(),
        markets: []
      });
    }
    
    // Upcoming events
    for (let i = 0; i < 50; i++) {
      const sport = sports[randomInt(0, sports.length - 1)];
      const sportInfo = SPORTS.find(s => s.id === sport);
      const league = sportInfo.leagues[randomInt(0, sportInfo.leagues.length - 1)];
      
      events.push({
        id: generateId('evt-'),
        sport,
        league,
        homeTeam: this.getRandomTeam(sport, 'home'),
        awayTeam: this.getRandomTeam(sport, 'away'),
        homeScore: 0,
        awayScore: 0,
        status: 'upcoming',
        startTime: new Date(Date.now() + randomBetween(3600000, 604800000)).toISOString(),
        timeRemaining: null,
        markets: []
      });
    }
    
    this.events = events;
  }
  
  generateMockMarkets() {
    const markets = [];
    
    this.events.forEach(event => {
      const marketTypes = MARKET_TYPES
        .filter(m => this.isMarketForSport(m.category, event.sport))
        .slice(0, randomInt(3, 8));
      
      marketTypes.forEach(marketType => {
        const selections = this.generateSelections(marketType, event);
        const bookmakers = Array.from(this.bookmakers.values())
          .filter(b => b.enabled && b.markets.includes(marketType.id))
          .slice(0, randomInt(3, 8));
        
        const bookmakerOdds = bookmakers.map(bm => {
          const baseOdds = selections.map(s => s.baseOdds * randomBetween(0.95, 1.08));
          const totalImplied = baseOdds.reduce((sum, o) => sum + 1/o, 0);
          const adjustedOdds = baseOdds.map(o => o * (totalImplied / (totalImplied - 0.05)));
          
          return {
            bookmaker: bm.id,
            bookmakerName: bm.name,
            odds: adjustedOdds.map((o, i) => ({
              selection: selections[i].name,
              odds: Math.round(o * 100) / 100,
              trend: randomBetween(-1, 1) > 0 ? 'up' : 'down'
            })),
            lastUpdate: new Date().toISOString()
          };
        });
        
        // Find best odds
        const allOdds = bookmakerOdds.flatMap(bo => bo.odds.map(o => ({ ...o, bookmaker: bo.bookmaker, bookmakerName: bo.bookmakerName })));
        const bestBySelection = {};
        
        selections.forEach(sel => {
          const selOdds = allOdds.filter(o => o.selection === sel.name);
          if (selOdds.length > 0) {
            selOdds.sort((a, b) => b.odds - a.odds);
            bestBySelection[sel.name] = selOdds[0];
          }
        });
        
        const bestOdds = Object.values(bestBySelection);
        const bestOverall = bestOdds.reduce((best, curr) => curr.odds > best.odds ? curr : best, bestOdds[0]);
        const secondBest = bestOdds.filter(o => o.bookmaker !== bestOverall.bookmaker).sort((a, b) => b.odds - a.odds)[0];
        
        const market = {
          id: generateId('mkt-'),
          eventId: event.id,
          event: `${event.homeTeam} vs ${event.awayTeam}`,
          sport: event.sport,
          league: event.league,
          marketType: marketType.category,
          marketName: marketType.name,
          marketId: marketType.id,
          selections: selections.map(s => ({
            id: s.id,
            name: s.name,
            baseOdds: s.baseOdds
          })),
          bookmakerOdds,
          bestOdds: bestOverall?.odds || 0,
          bestBookmaker: bestOverall?.bookmakerName || '',
          bestSelection: bestOverall?.selection || '',
          secondBestOdds: secondBest?.odds || 0,
          secondBestBookmaker: secondBest?.bookmakerName || '',
          edge: bestOverall && secondBest ? ((bestOverall.odds - secondBest.odds) / secondBest.odds) * 100 : 0,
          startTime: event.startTime,
          status: event.status,
          lastUpdate: new Date().toISOString()
        };
        
        markets.push(market);
        event.markets.push(market.id);
      });
    });
    
    this.markets = markets;
  }
  
  generateSelections(marketType, event) {
    const templates = {
      match: [
        { name: event.homeTeam, baseOdds: randomBetween(1.5, 3.5) },
        { name: 'Draw', baseOdds: randomBetween(3.0, 4.5) },
        { name: event.awayTeam, baseOdds: randomBetween(1.5, 3.5) }
      ],
      spread: [
        { name: `${event.homeTeam} -${randomBetween(1.5, 10.5).toFixed(1)}`, baseOdds: randomBetween(1.85, 1.95) },
        { name: `${event.awayTeam} +${randomBetween(1.5, 10.5).toFixed(1)}`, baseOdds: randomBetween(1.85, 1.95) }
      ],
      totals: [
        { name: `Over ${randomBetween(30, 200).toFixed(1)}`, baseOdds: randomBetween(1.85, 1.95) },
        { name: `Under ${randomBetween(30, 200).toFixed(1)}`, baseOdds: randomBetween(1.85, 1.95) }
      ],
      player: [
        { name: `Over ${randomBetween(10, 50)}.5`, baseOdds: randomBetween(1.7, 2.2) },
        { name: `Under ${randomBetween(10, 50)}.5`, baseOdds: randomBetween(1.7, 2.2) }
      ],
      exotic: [
        { name: 'Exacta', baseOdds: randomBetween(10, 100) },
        { name: 'Quinella', baseOdds: randomBetween(5, 50) },
        { name: 'Trifecta', baseOdds: randomBetween(50, 500) },
        { name: 'First 4', baseOdds: randomBetween(200, 2000) }
      ],
      futures: [
        { name: event.homeTeam, baseOdds: randomBetween(3, 20) },
        { name: event.awayTeam, baseOdds: randomBetween(3, 20) },
        { name: 'Field', baseOdds: randomBetween(5, 30) }
      ],
      racing: [
        { name: 'Horse 1', baseOdds: randomBetween(2, 15) },
        { name: 'Horse 2', baseOdds: randomBetween(3, 20) },
        { name: 'Horse 3', baseOdds: randomBetween(4, 25) },
        { name: 'Horse 4', baseOdds: randomBetween(5, 30) },
        { name: 'Field', baseOdds: randomBetween(8, 50) }
      ]
    };
    
    const selectionTemplates = templates[marketType.category] || templates.match;
    return selectionTemplates.map((s, i) => ({ ...s, id: `${marketType.id}-${i}` }));
  }
  
  isMarketForSport(category, sport) {
    const sportMarkets = {
      soccer: ['match', 'spread', 'totals', 'player', 'futures'],
      afl: ['match', 'spread', 'totals', 'player', 'futures', 'exotic'],
      'rugby-league': ['match', 'spread', 'totals', 'player', 'futures'],
      'rugby-union': ['match', 'spread', 'totals', 'player', 'futures'],
      basketball: ['match', 'spread', 'totals', 'player', 'futures'],
      tennis: ['match', 'spread', 'totals', 'player', 'futures'],
      cricket: ['match', 'totals', 'player', 'futures'],
      racing: ['racing', 'exotic'],
      golf: ['futures', 'player'],
      boxing: ['match', 'futures'],
      mma: ['match', 'futures'],
      'american-football': ['match', 'spread', 'totals', 'player', 'futures'],
      baseball: ['match', 'spread', 'totals', 'player', 'futures'],
      hockey: ['match', 'spread', 'totals', 'player', 'futures'],
      esports: ['match', 'futures']
    };
    return sportMarkets[sport]?.includes(category) || false;
  }
  
  getRandomTeam(sport, side) {
    const teams = {
      soccer: ['Sydney FC', 'Melbourne Victory', 'Melbourne City', 'Western United', 'Adelaide United', 'Brisbane Roar', 'Newcastle Jets', 'Central Coast Mariners', 'Perth Glory', 'Wellington Phoenix'],
      afl: ['Collingwood', 'Carlton', 'Essendon', 'Richmond', 'Melbourne', 'Geelong', 'Brisbane Lions', 'Sydney Swans', 'West Coast', 'Fremantle', 'Port Adelaide', 'Adelaide', 'St Kilda', 'Western Bulldogs', 'GWS Giants', 'Gold Coast', 'North Melbourne', 'Hawthorn'],
      'rugby-league': ['Penrith Panthers', 'Melbourne Storm', 'Sydney Roosters', 'South Sydney', 'Parramatta', 'Manly', 'Cronulla', 'Newcastle', 'Canberra', 'Brisbane', 'Gold Coast', 'Wests Tigers', 'Canterbury', 'St George Illawarra', 'North Queensland', 'Warriors', 'Dolphins'],
      'rugby-union': ['NSW Waratahs', 'Queensland Reds', 'ACT Brumbies', 'Western Force', 'Melbourne Rebels', 'Fijian Drua', 'Moana Pasifika'],
      basketball: ['Sydney Kings', 'Melbourne United', 'Tasmania JackJumpers', 'Illawarra Hawks', 'Perth Wildcats', 'New Zealand Breakers', 'Cairns Taipans', 'Adelaide 36ers', 'Brisbane Bullets', 'SE Melbourne Phoenix'],
      tennis: ['Djokovic', 'Alcaraz', 'Medvedev', 'Sinner', 'Zverev', 'Ruud', 'Rune', 'Tsitsipas', 'Hurkacz', 'Fritz'],
      cricket: ['Australia', 'India', 'England', 'Pakistan', 'South Africa', 'New Zealand', 'Sri Lanka', 'West Indies', 'Bangladesh', 'Afghanistan'],
      racing: ['Horse 1', 'Horse 2', 'Horse 3', 'Horse 4', 'Horse 5', 'Horse 6', 'Horse 7', 'Horse 8'],
      golf: ['Scheffler', 'McIlroy', 'Rahm', 'Morikawa', 'Thomas', 'Cantlay', 'Schauffele', 'Hovland', 'Fitzpatrick', 'Young'],
      boxing: ['Fury', 'Usyk', 'Joshua', 'Wilder', 'Canelo', 'Benavidez', 'Beterbiev', 'Bivol'],
      mma: ['Makhachev', 'Volkanovski', 'Pereira', 'Edwards', 'Strickland', 'Topuria', 'O\'Malley', 'Pantoja'],
      'american-football': ['Chiefs', '49ers', 'Ravens', 'Bills', 'Cowboys', 'Eagles', 'Lions', 'Dolphins'],
      baseball: ['Dodgers', 'Yankees', 'Braves', 'Astros', 'Phillies', 'Rangers', 'Orioles', 'Twins'],
      hockey: ['Oilers', 'Panthers', 'Rangers', 'Stars', 'Avalanche', 'Bruins', 'Maple Leafs', 'Lightning'],
      esports: ['T1', 'G2', 'Gen.G', 'JDG', 'TL', 'C9', 'FNC', 'DRX']
    };
    
    const sportTeams = teams[sport] || ['Team A', 'Team B'];
    return sportTeams[randomInt(0, sportTeams.length - 1)];
  }
  
  getTimeRemaining() {
    const minutes = randomInt(1, 90);
    if (minutes < 45) return `${minutes}'`;
    if (minutes === 45) return 'HT';
    if (minutes < 90) return `${minutes}'`;
    return 'FT';
  }
  
  findArbitrageOpportunities(minEdge = 1.0) {
    const opportunities = [];
    
    this.markets.forEach(market => {
      // Check each selection for arbitrage
      market.selections.forEach(selection => {
        const odds = market.bookmakerOdds
          .map(bm => bm.odds.find(o => o.selection === selection.name))
          .filter(Boolean);
        
        if (odds.length >= 2) {
          const best = odds.reduce((a, b) => a.odds > b.odds ? a : b);
          const secondBest = odds.filter(o => o.bookmaker !== best.bookmaker).reduce((a, b) => a.odds > b.odds ? a : b, odds[0]);
          
          if (secondBest && best.odds > secondBest.odds) {
            const edge = ((best.odds - secondBest.odds) / secondBest.odds) * 100;
            
            if (edge >= minEdge) {
              opportunities.push({
                id: generateId('arb-'),
                eventId: market.eventId,
                event: market.event,
                market: market.marketName,
                selection: selection.name,
                bestOdds: best.odds,
                bestBookmaker: best.bookmakerName,
                secondBestOdds: secondBest.odds,
                secondBestBookmaker: secondBest.bookmakerName,
                edge,
                startTime: market.startTime
              });
            }
          }
        }
      });
      
      // Check for cross-market arbitrage (e.g., H2H vs Draw No Bet)
      if (market.marketType === 'match') {
        // This would check related markets for arbitrage
      }
    });
    
    this.arbitrageOpportunities = opportunities.sort((a, b) => b.edge - a.edge);
    return this.arbitrageOpportunities;
  }
  
  async fetchAllOdds() {
    if (this.mockMode) {
      // Simulate API delay
      await new Promise(r => setTimeout(r, randomBetween(500, 1500)));
      
      // Update some odds randomly
      this.markets.forEach(market => {
        if (Math.random() < 0.3) {
          market.bookmakerOdds.forEach(bm => {
            bm.odds.forEach(o => {
              const change = randomBetween(-0.05, 0.05);
              o.odds = Math.max(1.01, Math.round((o.odds + change) * 100) / 100);
              o.trend = change > 0 ? 'up' : change < 0 ? 'down' : 'stable';
            });
          });
          
          // Recalculate best odds
          this.recalculateBestOdds(market);
        }
      });
      
      this.findArbitrageOpportunities();
      this.lastUpdate = new Date();
      this.emit('odds:updated', { markets: this.markets, events: this.events });
    } else {
      // Real API implementation would go here
      await this.fetchFromAPIs();
    }
  }
  
  recalculateBestOdds(market) {
    const allOdds = market.bookmakerOdds.flatMap(bo => bo.odds.map(o => ({ ...o, bookmaker: bo.bookmaker, bookmakerName: bo.bookmakerName })));
    const bestBySelection = {};
    
    market.selections.forEach(sel => {
      const selOdds = allOdds.filter(o => o.selection === sel.name);
      if (selOdds.length > 0) {
        selOdds.sort((a, b) => b.odds - a.odds);
        bestBySelection[sel.name] = selOdds[0];
      }
    });
    
    const bestOdds = Object.values(bestBySelection);
    const bestOverall = bestOdds.reduce((best, curr) => curr.odds > best.odds ? curr : best, bestOdds[0]);
    const secondBest = bestOdds.filter(o => o.bookmaker !== bestOverall.bookmaker).sort((a, b) => b.odds - a.odds)[0];
    
    market.bestOdds = bestOverall?.odds || 0;
    market.bestBookmaker = bestOverall?.bookmakerName || '';
    market.bestSelection = bestOverall?.selection || '';
    market.secondBestOdds = secondBest?.odds || 0;
    market.secondBestBookmaker = secondBest?.bookmakerName || '';
    market.edge = bestOverall && secondBest ? ((bestOverall.odds - secondBest.odds) / secondBest.odds) * 100 : 0;
    market.lastUpdate = new Date().toISOString();
  }
  
  async fetchFromAPIs() {
    const promises = Array.from(this.bookmakers.entries())
      .filter(([, b]) => b.enabled)
      .map(([id, bookmaker]) => this.fetchBookmakerOdds(id, bookmaker));
    
    const results = await Promise.allSettled(promises);
    
    results.forEach((result, index) => {
      const bookmakerId = Array.from(this.bookmakers.keys())[index];
      if (result.status === 'fulfilled') {
        this.processBookmakerData(bookmakerId, result.value);
        this.bookmakers.get(bookmakerId).lastUpdate = new Date();
      } else {
        console.error(`Failed to fetch from ${bookmakerId}:`, result.reason);
      }
    });
    
    this.mergeAndCalculate();
    this.lastUpdate = new Date();
    this.emit('odds:updated', { markets: this.markets, events: this.events });
  }
  
  async fetchBookmakerOdds(id, bookmaker) {
    // Real implementation would call actual APIs
    // This is a placeholder for the actual fetch logic
    const response = await fetch(`${bookmaker.api}/odds`, {
      headers: { 'Authorization': `Bearer ${process.env[`${id.toUpperCase()}_API_KEY`]}` }
    });
    return response.json();
  }
  
  processBookmakerData(bookmakerId, data) {
    // Process and normalize data from each bookmaker
    // Implementation depends on each bookmaker's API structure
  }
  
  mergeAndCalculate() {
    // Merge odds from all bookmakers and calculate best odds, arbitrage, etc.
    this.findArbitrageOpportunities();
  }
  
  startPeriodicUpdates() {
    // Live events update more frequently
    setInterval(() => {
      if (this.mockMode && !document.hidden) {
        this.fetchAllOdds().catch(console.error);
      }
    }, REFRESH_INTERVALS.live);
    
    // Full refresh less frequently
    setInterval(() => {
      if (this.mockMode && !document.hidden) {
        this.generateMockEvents();
        this.generateMockMarkets();
        this.emit('odds:updated', { markets: this.markets, events: this.events });
      }
    }, REFRESH_INTERVALS.pre_match);
  }
  
  // Public API methods
  getMarkets() { return this.markets; }
  getEvents() { return this.events; }
  getArbitrageOpportunities(minEdge = 1.0) { 
    return this.arbitrageOpportunities.filter(o => o.edge >= minEdge); 
  }
  
  getFilteredMarkets(filters) {
    return this.markets.filter(market => {
      if (filters.sport && market.sport !== filters.sport) return false;
      if (filters.market && market.marketId !== filters.market) return false;
      if (filters.bookmaker && market.bestBookmaker !== filters.bookmaker) return false;
      if (filters.timeframe) {
        const start = new Date(market.startTime);
        const now = new Date();
        const hours = (start - now) / 3600000;
        if (filters.timeframe === '1h' && hours > 1) return false;
        if (filters.timeframe === '24h' && hours > 24) return false;
        if (filters.timeframe === 'week' && hours > 168) return false;
      }
      return true;
    });
  }
  
  getPopularMarkets() {
    return this.getFilteredMarkets({}).filter(m => ['head_to_head', 'match_winner', 'line', 'total'].includes(m.marketId)).slice(0, 20);
  }
  
  getMatchMarkets() {
    return this.getFilteredMarkets({}).filter(m => ['match', 'spread'].includes(m.marketType));
  }
  
  getPlayerPropMarkets() {
    return this.getFilteredMarkets({}).filter(m => m.marketType === 'player');
  }
  
  getExoticMarkets() {
    return this.getFilteredMarkets({}).filter(m => ['exotic', 'racing'].includes(m.marketType));
  }
  
  getFuturesMarkets() {
    return this.getFilteredMarkets({}).filter(m => m.marketType === 'futures');
  }
  
  getLiveMarkets() {
    return this.getFilteredMarkets({}).filter(m => m.status === 'live');
  }
  
  getLiveEvents(sport = '') {
    return this.events
      .filter(e => e.status === 'live' && (!sport || e.sport === sport))
      .map(event => ({
        ...event,
        markets: event.markets.map(marketId => this.markets.find(m => m.id === marketId)).filter(Boolean)
      }));
  }
  
  getAvailableSports() {
    const sportsInMarkets = [...new Set(this.markets.map(m => m.sport))];
    return SPORTS.filter(s => sportsInMarkets.includes(s.id));
  }
  
  getAvailableMarkets() {
    const marketsInData = [...new Set(this.markets.map(m => m.marketId))];
    return MARKET_TYPES.filter(m => marketsInData.includes(m.id));
  }
  
  getAvailableBookmakers() {
    return Array.from(this.bookmakers.values()).filter(b => b.enabled);
  }
  
  setBookmakerEnabled(id, enabled) {
    const bm = this.bookmakers.get(id);
    if (bm) { bm.enabled = enabled; this.emit('bookmaker:toggle', { id, enabled }); }
  }
  
  refresh() { return this.fetchAllOdds(); }
  
  getLastUpdate() { return this.lastUpdate; }
  
  getConnectionStatus() { return this.isConnected ? 'connected' : 'disconnected'; }
}

// Helper
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// services/swarm-router.js
// ==========================================================================
// BETSONLY - Swarm Router (Intelligent Agent System)
// ==========================================================================

import { EventEmitter } from '../utils/event-emitter.js';
import { SWARM_STRATEGIES } from '../utils/constants.js';
import { generateId, randomBetween, randomInt, kellyCriterion, calculateArbitrage } from '../utils/helpers.js';

export class SwarmRouter extends EventEmitter {
  constructor(oddsService) {
    super();
    this.oddsService = oddsService;
    this.agents = new Map();
    this.strategy = 'best-price';
    this.minEdge = 1.0;
    this.maxStake = 5;
    this.confidence = 85;
    this.enabledBookmakers = new Set();
    this.isRunning = false;
    this.performanceHistory = [];
    this.activityLog = [];
    this.nodes = [];
    this.efficiency = 0;
    this.totalRequests = 0;
    this.successfulRoutes = 0;
    this.startTime = null;
  }
  
  initialize() {
    this.createAgents();
    this.createNodes();
    this.loadConfig();
    this.emit('initialized');
  }
  
  createAgents() {
    // Create specialized agents for different tasks
    const agentTypes = [
      { id: 'scanner', name: 'Market Scanner', role: 'scan', count: 3, color: '#3b82f6' },
      { id: 'analyzer', name: 'Odds Analyzer', role: 'analyze', count: 2, color: '#8b5cf6' },
      { id: 'arbitrage', name: 'Arbitrage Hunter', role: 'arbitrage', count: 2, color: '#f59e0b' },
      { id: 'value', name: 'Value Finder', role: 'value', count: 2, color: '#10b981' },
      { id: 'router', name: 'Route Optimizer', role: 'route', count: 1, color: '#ec4899' },
      { id: 'monitor', name: 'Live Monitor', role: 'monitor', count: 2, color: '#06b6d4' }
    ];
    
    agentTypes.forEach(type => {
      for (let i = 0; i < type.count; i++) {
        const agentId = `${type.id}-${i + 1}`;
        this.agents.set(agentId, {
          id: agentId,
          name: `${type.name} ${i + 1}`,
          type: type.id,
          role: type.role,
          color: type.color,
          status: 'idle',
          lastTask: null,
          tasksCompleted: 0,
          successRate: 100,
          avgLatency: 0,
          currentTarget: null
        });
      }
    });
  }
  
  createNodes() {
    // Visual swarm nodes for canvas rendering
    const agentArray = Array.from(this.agents.values());
    this.nodes = agentArray.map((agent, i) => ({
      ...agent,
      x: randomBetween(100, 700),
      y: randomBetween(100, 350),
      vx: 0,
      vy: 0,
      radius: 20,
      connections: [],
      pulse: 0
    }));
  }
  
  loadConfig() {
    try {
      const config = JSON.parse(localStorage.getItem('bets-only-swarm-config') || '{}');
      this.strategy = config.strategy || 'best-price';
      this.minEdge = config.minEdge || 1.0;
      this.maxStake = config.maxStake || 5;
      this.confidence = config.confidence || 85;
      this.enabledBookmakers = new Set(config.enabledBookmakers || []);
    } catch (e) {
      // Enable all by default
      this.oddsService.getAvailableBookmakers().forEach(b => this.enabledBookmakers.add(b.id));
    }
  }
  
  saveConfig() {
    localStorage.setItem('bets-only-swarm-config', JSON.stringify({
      strategy: this.strategy,
      minEdge: this.minEdge,
      maxStake: this.maxStake,
      confidence: this.confidence,
      enabledBookmakers: Array.from(this.enabledBookmakers)
    }));
  }
  
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startTime = Date.now();
    this.updateAgentStatus('all', 'scanning');
    this.runSwarmCycle();
    this.emit('started');
    this.logActivity('system', 'Swarm started', `Strategy: ${this.strategy}`);
  }
  
  stop() {
    this.isRunning = false;
    this.updateAgentStatus('all', 'idle');
    this.emit('stopped');
    this.logActivity('system', 'Swarm stopped', `Uptime: ${this.formatUptime()}`);
  }
  
  reset() {
    this.stop();
    this.performanceHistory = [];
    this.activityLog = [];
    this.totalRequests = 0;
    this.successfulRoutes = 0;
    this.efficiency = 0;
    this.agents.forEach(agent => {
      agent.tasksCompleted = 0;
      agent.successRate = 100;
      agent.avgLatency = 0;
    });
    this.saveConfig();
    this.emit('reset');
    this.logActivity('system', 'Swarm reset', 'All statistics cleared');
  }
  
  setStrategy(strategy) {
    this.strategy = strategy;
    this.saveConfig();
    this.logActivity('config', 'Strategy changed', strategy);
  }
  
  setMinEdge(edge) { this.minEdge = edge; this.saveConfig(); }
  setMaxStake(stake) { this.maxStake = stake; this.saveConfig(); }
  setConfidence(conf) { this.confidence = conf; this.saveConfig(); }
  
  setBookmakerEnabled(bookmaker, enabled) {
    if (enabled) this.enabledBookmakers.add(bookmaker);
    else this.enabledBookmakers.delete(bookmaker);
    this.saveConfig();
  }
  
  async runSwarmCycle() {
    if (!this.isRunning) return;
    
    const cycleStart = performance.now();
    
    try {
      // Phase 1: Scan markets
      await this.phaseScan();
      
      // Phase 2: Analyze opportunities
      const opportunities = await this.phaseAnalyze();
      
      // Phase 3: Route to best odds
      await this.phaseRoute(opportunities);
      
      // Phase 4: Monitor live changes
      await this.phaseMonitor();
      
      const cycleTime = performance.now() - cycleStart;
      this.recordPerformance(cycleTime, opportunities.length);
      
    } catch (error) {
      this.logActivity('error', 'Cycle error', error.message);
    }
    
    // Schedule next cycle
    setTimeout(() => this.runSwarmCycle(), randomBetween(2000, 5000));
  }
  
  async phaseScan() {
    const scanners = this.getAgentsByRole('scan');
    const markets = this.oddsService.getMarkets();
    
    for (const agent of scanners) {
      if (!this.isRunning) break;
      agent.status = 'scanning';
      agent.currentTarget = `Scanning ${markets.length} markets`;
      this.emit('agent:update', agent);
      
      // Simulate scanning work
      await this.delay(randomBetween(100, 300));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
    
    this.totalRequests += scanners.length;
    this.logActivity('scanner', 'Market scan complete', `${markets.length} markets scanned`);
  }
  
  async phaseAnalyze() {
    const analyzers = this.getAgentsByRole('analyze');
    const arbitrageAgents = this.getAgentsByRole('arbitrage');
    const valueAgents = this.getAgentsByRole('value');
    
    const opportunities = [];
    
    // Analyze for arbitrage
    for (const agent of arbitrageAgents) {
      if (!this.isRunning) break;
      agent.status = 'analyzing';
      agent.currentTarget = 'Hunting arbitrage';
      this.emit('agent:update', agent);
      
      const arbOpps = this.oddsService.getArbitrageOpportunities(this.minEdge);
      opportunities.push(...arbOpps.map(opp => ({ ...opp, type: 'arbitrage', agent: agent.id })));
      
      await this.delay(randomBetween(200, 500));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
    
    // Analyze for value bets
    for (const agent of valueAgents) {
      if (!this.isRunning) break;
      agent.status = 'analyzing';
      agent.currentTarget = 'Finding value bets';
      this.emit('agent:update', agent);
      
      const valueOpps = this.findValueBets();
      opportunities.push(...valueOpps.map(opp => ({ ...opp, type: 'value', agent: agent.id })));
      
      await this.delay(randomBetween(200, 500));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
    
    // General analysis
    for (const agent of analyzers) {
      if (!this.isRunning) break;
      agent.status = 'analyzing';
      agent.currentTarget = 'Analyzing odds movement';
      this.emit('agent:update', agent);
      
      await this.delay(randomBetween(100, 300));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
    
    this.logActivity('analyzer', 'Analysis complete', `${opportunities.length} opportunities found`);
    return opportunities;
  }
  
  async phaseRoute(opportunities) {
    const routers = this.getAgentsByRole('route');
    
    for (const agent of routers) {
      if (!this.isRunning) break;
      agent.status = 'routing';
      agent.currentTarget = `Routing ${opportunities.length} opportunities`;
      this.emit('agent:update', agent);
      
      for (const opp of opportunities) {
        const route = this.calculateOptimalRoute(opp);
        if (route) {
          this.successfulRoutes++;
          this.emit('opportunity:routed', { opportunity: opp, route });
          
          if (opp.edge >= this.minEdge && opp.confidence >= this.confidence) {
            this.emit('opportunity:found', opp);
          }
        }
      }
      
      await this.delay(randomBetween(100, 200));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
  }
  
  async phaseMonitor() {
    const monitors = this.getAgentsByRole('monitor');
    const liveEvents = this.oddsService.getLiveEvents();
    
    for (const agent of monitors) {
      if (!this.isRunning) break;
      agent.status = 'monitoring';
      agent.currentTarget = `Monitoring ${liveEvents.length} live events`;
      this.emit('agent:update', agent);
      
      // Check for odds movements
      liveEvents.forEach(event => {
        event.markets.forEach(market => {
          market.bookmakerOdds.forEach(bm => {
            bm.odds.forEach(o => {
              if (o.trend !== 'stable' && Math.random() < 0.1) {
                this.emit('odds:movement', { event, market, selection: o, trend: o.trend });
              }
            });
          });
        });
      });
      
      await this.delay(randomBetween(50, 150));
      agent.tasksCompleted++;
      agent.status = 'idle';
      agent.currentTarget = null;
    }
  }
  
  findValueBets() {
    const markets = this.oddsService.getMarkets();
    const valueBets = [];
    
    markets.forEach(market => {
      market.selections.forEach(selection => {
        // Calculate true probability from all bookmakers
        const allOdds = market.bookmakerOdds
          .filter(bm => this.enabledBookmakers.has(bm.bookmaker))
          .flatMap(bm => bm.odds.filter(o => o.selection === selection.name).map(o => o.odds));
        
        if (allOdds.length >= 3) {
          // Use median as fair odds estimate
          const sorted = allOdds.sort((a, b) => a - b);
          const fairOdds = sorted[Math.floor(sorted.length / 2)];
          const fairProb = 1 / fairOdds;
          
          // Check each bookmaker for value
          market.bookmakerOdds
            .filter(bm => this.enabledBookmakers.has(bm.bookmaker))
            .forEach(bm => {
              const selOdds = bm.odds.find(o => o.selection === selection.name);
              if (selOdds) {
                const impliedProb = 1 / selOdds.odds;
                const edge = ((fairProb - impliedProb) / impliedProb) * 100;
                
                if (edge > this.minEdge) {
                  const kelly = kellyCriterion(fairProb, selOdds.odds, 0.25); // Quarter Kelly
                  valueBets.push({
                    id: generateId('val-'),
                    eventId: market.eventId,
                    event: market.event,
                    market: market.marketName,
                    selection: selection.name,
                    odds: selOdds.odds,
                    bookmaker: bm.bookmakerName,
                    fairOdds: Math.round(fairOdds * 100) / 100,
                    edge: Math.round(edge * 100) / 100,
                    kellyStake: Math.round(kelly * 10000) / 100,
                    confidence: Math.min(99, Math.round(50 + edge * 2)),
                    type: 'value'
                  });
                }
              }
            });
        }
      });
    });
    
    return valueBets.sort((a, b) => b.edge - a.edge).slice(0, 20);
  }
  
  calculateOptimalRoute(opportunity) {
    const routes = [];
    
    switch (this.strategy) {
      case 'best-price':
        routes.push({
          type: 'single',
          bookmaker: opportunity.bestBookmaker,
          odds: opportunity.bestOdds,
          stake: this.maxStake,
          expectedValue: opportunity.edge
        });
        break;
        
      case 'arbitrage':
        if (opportunity.type === 'arbitrage') {
          // Calculate arbitrage stakes
          const arb = calculateArbitrage([opportunity.bestOdds, opportunity.secondBestOdds]);
          if (arb) {
            routes.push({
              type: 'arbitrage',
              legs: [
                { bookmaker: opportunity.bestBookmaker, odds: opportunity.bestOdds, stake: arb.stakes[0] * this.maxStake },
                { bookmaker: opportunity.secondBestBookmaker, odds: opportunity.secondBestOdds, stake: arb.stakes[1] * this.maxStake }
              ],
              guaranteedProfit: arb.profit,
              totalStake: this.maxStake
            });
          }
        }
        break;
        
      case 'value-betting':
        if (opportunity.type === 'value') {
          routes.push({
            type: 'value',
            bookmaker: opportunity.bookmaker,
            odds: opportunity.odds,
            stake: Math.min(this.maxStake, opportunity.kellyStake),
            expectedValue: opportunity.edge,
            kellyFraction: opportunity.kellyStake / this.maxStake
          });
        }
        break;
        
      case 'multi-book':
        // Split across multiple bookmakers for best average odds
        const bookmakers = this.oddsService.getAvailableBookmakers().filter(b => this.enabledBookmakers.has(b.id));
        if (bookmakers.length >= 2) {
          routes.push({
            type: 'multi-book',
            legs: bookmakers.slice(0, 3).map(bm => ({
              bookmaker: bm.name,
              odds: opportunity.bestOdds, // Simplified
              stake: this.maxStake / 3
            })),
            averageOdds: opportunity.bestOdds
          });
        }
        break;
    }
    
    return routes[0] || null;
  }
  
  getAgentsByRole(role) {
    return Array.from(this.agents.values()).filter(a => a.role === role);
  }
  
  updateAgentStatus(agentId, status) {
    if (agentId === 'all') {
      this.agents.forEach(a => { a.status = status; this.emit('agent:update', a); });
    } else {
      const agent = this.agents.get(agentId);
      if (agent) { agent.status = status; this.emit('agent:update', agent); }
    }
  }
  
  recordPerformance(cycleTime, opportunitiesFound) {
    this.efficiency = this.totalRequests > 0 ? Math.round((this.successfulRoutes / this.totalRequests) * 10000) / 100 : 0;
    
    this.performanceHistory.push({
      timestamp: Date.now(),
      cycleTime,
      opportunitiesFound,
      efficiency: this.efficiency,
      activeAgents: Array.from(this.agents.values()).filter(a => a.status !== 'idle').length
    });
    
    // Keep last 100 entries
    if (this.performanceHistory.length > 100) this.performanceHistory.shift();
    
    this.emit('swarm:update', {
      nodes: this.nodes,
      health: this.getHealth(),
      activity: this.activityLog.slice(-20),
      performance: this.performanceHistory
    });
  }
  
  getHealth() {
    const activeAgents = Array.from(this.agents.values()).filter(a => a.status !== 'idle').length;
    const totalAgents = this.agents.size;
    
    if (!this.isRunning) return { status: 'idle', message: 'Swarm stopped' };
    if (activeAgents === 0) return { status: 'healthy', message: 'All agents idle, waiting for cycle' };
    if (activeAgents < totalAgents * 0.3) return { status: 'healthy', message: `${activeAgents}/${totalAgents} agents active` };
    if (activeAgents < totalAgents * 0.7) return { status: 'warning', message: `High load: ${activeAgents}/${totalAgents} agents busy` };
    return { status: 'error', message: `Overloaded: ${activeAgents}/${totalAgents} agents busy` };
  }
  
  getEfficiency() { return this.efficiency; }
  getNodes() { return this.nodes; }
  
  logActivity(agent, action, result) {
    const entry = {
      timestamp: Date.now(),
      agent,
      action,
      result
    };
    this.activityLog.push(entry);
    if (this.activityLog.length > 200) this.activityLog.shift();
  }
  
  formatUptime() {
    if (!this.startTime) return '0s';
    const ms = Date.now() - this.startTime;
    if (ms < 60000) return `${Math.round(ms / 1000)}s`;
    if (ms < 3600000) return `${Math.round(ms / 60000)}m`;
    return `${Math.round(ms / 3600000)}h`;
  }
  
  delay(ms) { return new Promise(r => setTimeout(r, ms)); }
  
  // Visualization
  renderVisualization() {
    const canvas = document.getElementById('swarm-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    
    this.drawSwarm(ctx, rect.width, rect.height);
    
    // Animation loop
    if (this.isRunning) {
      requestAnimationFrame(() => this.renderVisualization());
    }
  }
  
  drawSwarm(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);
    
    // Update node positions with physics
    this.updateNodePhysics(width, height);
    
    // Draw connections
    this.nodes.forEach(node => {
      node.connections.forEach(connId => {
        const target = this.nodes.find(n => n.id === connId);
        if (target) {
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(target.x, target.y);
          ctx.strokeStyle = `${node.color}20`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    });
    
    // Draw nodes
    this.nodes.forEach(node => {
      const agent = this.agents.get(node.id);
      const isActive = agent && agent.status !== 'idle';
      
      // Pulse effect
      if (isActive) {
        node.pulse = Math.min(1, node.pulse + 0.1);
      } else {
        node.pulse = Math.max(0, node.pulse - 0.05);
      }
      
      // Glow
      if (node.pulse > 0) {
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.radius * 3);
        gradient.addColorStop(0, `${node.color}${Math.round(node.pulse * 50).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, `${node.color}00`);
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
      
      // Node body
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? node.color : `${node.color}80`;
      ctx.fill();
      ctx.strokeStyle = node.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Status indicator
      if (isActive) {
        ctx.beginPath();
        ctx.arc(node.x + node.radius - 4, node.y - node.radius + 4, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#10b981';
        ctx.fill();
        ctx.strokeStyle = '#0a0e17';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      
      // Label
      ctx.font = '10px Inter';
      ctx.fillStyle = '#d1d5db';
      ctx.textAlign = 'center';
      ctx.fillText(node.name.split(' ')[0], node.x, node.y + node.radius + 14);
    });
  }
  
  updateNodePhysics(width, height) {
    const forceStrength = 0.01;
    const repulsionStrength = 1000;
    const centerForce = 0.001;
    
    this.nodes.forEach(node => {
      // Repulsion from other nodes
      this.nodes.forEach(other => {
        if (node === other) return;
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = repulsionStrength / (dist * dist);
        node.vx += (dx / dist) * force;
        node.vy += (dy / dist) * force;
      });
      
      // Center attraction
      const cx = width / 2 - node.x;
      const cy = height / 2 - node.y;
      node.vx += cx * centerForce;
      node.vy += cy * centerForce;
      
      // Connections attraction
      node.connections.forEach(connId => {
        const target = this.nodes.find(n => n.id === connId);
        if (target) {
          const dx = target.x - node.x;
          const dy = target.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = forceStrength * (dist - 150);
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }
      });
      
      // Damping
      node.vx *= 0.9;
      node.vy *= 0.9;
      
      // Update position
      node.x += node.vx;
      node.y += node.vy;
      
      // Boundary constraints
      const margin = 50;
      node.x = Math.max(margin, Math.min(width - margin, node.x));
      node.y = Math.max(margin, Math.min(height - margin, node.y));
    });
    
    // Build connections based on agent roles
    this.nodes.forEach(node => {
      const agent = this.agents.get(node.id);
      if (!agent) return;
      
      node.connections = [];
      const relatedRoles = this.getRelatedRoles(agent.role);
      this.nodes.forEach(other => {
        const otherAgent = this.agents.get(other.id);
        if (otherAgent && relatedRoles.includes(otherAgent.role) && Math.random() < 0.3) {
          node.connections.push(other.id);
        }
      });
    });
  }
  
  getRelatedRoles(role) {
    const relations = {
      scan: ['analyze', 'monitor'],
      analyze: ['scan', 'arbitrage', 'value', 'route'],
      arbitrage: ['analyze', 'route'],
      value: ['analyze', 'route'],
      route: ['arbitrage', 'value', 'analyze'],
      monitor: ['scan', 'route']
    };
    return relations[role] || [];
  }
}

// charts/chart-manager.js
// ==========================================================================
// BETSONLY - Chart Manager
// ==========================================================================

import { Chart, registerables } from 'chart.js';
import { formatOdds } from '../utils/helpers.js';

Chart.register(...registerables);

export class ChartManager {
  constructor() {
    this.charts = new Map();
    this.data = {
      oddsHistory: new Map(),
      volumeHistory: new Map(),
      performanceHistory: [],
      marketEfficiency: new Map(),
      bookmakerComparison: new Map()
    };
    this.filters = { sport: '', timeframe: '6h' };
    this.chartType = 'line';
    this.activeSeries = new Set(['best']);
    this.colorPalette = [
      '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
      '#ec4899', '#06b6d4', '#22c55e', '#f97316', '#eab308',
      '#14b8a6', '#a855f7', '#f43f5e', '#84cc16', '#6366f1'
    ];
  }
  
  initialize() {
    this.setDefaultOptions();
  }
  
  setDefaultOptions() {
    Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    Chart.defaults.font.size = 11;
    Chart.defaults.color = '#9ca3af';
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.padding = 16;
    Chart.defaults.elements.point.radius = 0;
    Chart.defaults.elements.point.hoverRadius = 6;
    Chart.defaults.interaction.mode = 'index';
    Chart.defaults.interaction.intersect = false;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(10, 14, 23, 0.95)';
    Chart.defaults.plugins.tooltip.titleColor = '#f9fafb';
    Chart.defaults.plugins.tooltip.bodyColor = '#d1d5db';
    Chart.defaults.plugins.tooltip.borderColor = '#374151';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.scales.x.grid.color = 'rgba(55, 65, 81, 0.3)';
    Chart.defaults.scales.y.grid.color = 'rgba(55, 65, 81, 0.3)';
    Chart.defaults.scales.x.ticks.color = '#6b7280';
    Chart.defaults.scales.y.ticks.color = '#6b7280';
  }
  
  // =========================================================================
  // Dashboard Charts
  // =========================================================================
  
  renderDashboardCharts() {
    this.renderOddsDistributionChart();
    this.renderVolumeChart();
  }
  
  renderOddsDistributionChart() {
    const ctx = document.getElementById('odds-distribution-chart');
    if (!ctx) return;
    
    if (this.charts.has('odds-distribution')) {
      this.charts.get('odds-distribution').destroy();
    }
    
    // Generate odds distribution data
    const distributions = this.generateOddsDistribution();
    
    this.charts.set('odds-distribution', new Chart(ctx, {
      type: 'bar',
      data: {
        labels: distributions.labels,
        datasets: [{
          label: 'Markets',
          data: distributions.counts,
          backgroundColor: 'rgba(16, 185, 129, 0.6)',
          borderColor: '#10b981',
          borderWidth: 1,
          borderRadius: 4,
          maxBarThickness: 40
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Odds Range', color: '#9ca3af' } },
          y: { title: { display: true, text: 'Number of Markets', color: '#9ca3af' }, beginAtZero: true }
        }
      }
    }));
  }
  
  renderVolumeChart() {
    const ctx = document.getElementById('volume-chart');
    if (!ctx) return;
    
    if (this.charts.has('volume')) {
      this.charts.get('volume').destroy();
    }
    
    const volumeData = this.generateVolumeData();
    
    this.charts.set('volume', new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: volumeData.labels,
        datasets: [{
          data: volumeData.values,
          backgroundColor: volumeData.colors,
          borderWidth: 2,
          borderColor: '#0a0e17',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { font: { size: 10 }, usePointStyle: true } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.parsed}%`
            }
          }
        },
        cutout: '65%'
      }
    }));
  }
  
  generateOddsDistribution() {
    const ranges = [
      { label: '1.01-1.50', min: 1.01, max: 1.50 },
      { label: '1.51-2.00', min: 1.51, max: 2.00 },
      { label: '2.01-3.00', min: 2.01, max: 3.00 },
      { label: '3.01-5.00', min: 3.01, max: 5.00 },
      { label: '5.01-10.00', min: 5.01, max: 10.00 },
      { label: '10.01-20.00', min: 10.01, max: 20.00 },
      { label: '20.01+', min: 20.01, max: 1000 }
    ];
    
    // This would use real data in production
    const counts = ranges.map(() => Math.floor(Math.random() * 200) + 50);
    
    return { labels: ranges.map(r => r.label), counts };
  }
  
  generateVolumeData() {
    const sports = ['Soccer', 'AFL', 'NRL', 'Basketball', 'Tennis', 'Racing', 'Cricket', 'Other'];
    const values = sports.map(() => Math.floor(Math.random() * 30) + 5);
    const total = values.reduce((a, b) => a + b, 0);
    const percentages = values.map(v => Math.round(v / total * 100));
    const colors = ['#22c55e', '#06b6d4', '#ef4444', '#f97316', '#eab308', '#8b5cf6', '#14b8a6', '#6b7280'];
    
    return { labels: sports, values: percentages, colors };
  }
  
  // =========================================================================
  // Analytics Charts
  // =========================================================================
  
  renderAll() {
    this.renderOddsTrendChart();
    this.renderMarketEfficiencyChart();
    this.renderBookmakerComparisonChart();
    this.renderProfitabilityChart();
    this.renderVolumeTrendsChart();
    this.renderKellyChart();
  }
  
  renderOddsTrendChart() {
    const ctx = document.getElementById('odds-trend-chart');
    if (!ctx) return;
    
    if (this.charts.has('odds-trend')) {
      this.charts.get('odds-trend').destroy();
    }
    
    const data = this.generateOddsTrendData();
    
    const datasets = [];
    if (this.activeSeries.has('best')) {
      datasets.push({
        label: 'Best Odds',
        data: data.best,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: this.chartType === 'area',
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 5
      });
    }
    if (this.activeSeries.has('avg')) {
      datasets.push({
        label: 'Average Odds',
        data: data.avg,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: this.chartType === 'area',
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 5,
        borderDash: [5, 5]
      });
    }
    if (this.activeSeries.has('spread')) {
      datasets.push({
        label: 'Spread (Best - Avg)',
        data: data.spread,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: this.chartType === 'area',
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 5,
        yAxisID: 'y1'
      });
    }
    
    this.charts.set('odds-trend', new Chart(ctx, {
      type: this.chartType === 'candlestick' ? 'candlestick' : 'line',
      data: { labels: data.labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top' } },
        scales: {
          x: { type: 'time', time: { unit: 'hour', displayFormats: { hour: 'HH:mm' } } },
          y: { title: { display: true, text: 'Odds', color: '#9ca3af' }, min: 1 },
          y1: { type: 'linear', display: false, position: 'right', min: 0 }
        }
      }
    }));
  }
  
  renderMarketEfficiencyChart() {
    const ctx = document.getElementById('market-efficiency-chart');
    if (!ctx) return;
    
    if (this.charts.has('market-efficiency')) {
      this.charts.get('market-efficiency').destroy();
    }
    
    const data = this.generateMarketEfficiencyData();
    
    this.charts.set('market-efficiency', new Chart(ctx, {
      type: 'heatmap',
      data: {
        labels: data.markets,
        datasets: [{
          label: 'Overround %',
          data: data.values,
          min: 0,
          max: 15,
          backgroundColor: (ctx) => {
            const value = ctx.dataset.data[ctx.dataIndex];
            if (value < 2) return '#10b981';
            if (value < 5) return '#f59e0b';
            if (value < 10) return '#f97316';
            return '#ef4444';
          },
          borderWidth: 1,
          borderColor: '#1f2937',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Market Type', color: '#9ca3af' } },
          y: { title: { display: true, text: 'Sport', color: '#9ca3af' }, reverse: true }
        }
      }
    }));
  }
  
  renderBookmakerComparisonChart() {
    const ctx = document.getElementById('bookmaker-comparison-chart');
    if (!ctx) return;
    
    if (this.charts.has('bookmaker-comparison')) {
      this.charts.get('bookmaker-comparison').destroy();
    }
    
    const data = this.generateBookmakerComparisonData();
    
    this.charts.set('bookmaker-comparison', new Chart(ctx, {
      type: 'radar',
      data: {
        labels: data.metrics,
        datasets: data.bookmakers.map((bm, i) => ({
          label: bm.name,
          data: bm.values,
          borderColor: bm.color,
          backgroundColor: `${bm.color}30`,
          pointBackgroundColor: bm.color,
          borderWidth: 2,
          pointRadius: 4
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          r: {
            angleLines: { color: '#374151' },
            grid: { color: '#374151' },
            pointLabels: { color: '#9ca3af', font: { size: 10 } },
            ticks: { display: false },
            min: 0,
            max: 100
          }
        }
      }
    }));
  }
  
  renderProfitabilityChart() {
    const ctx = document.getElementById('profitability-chart');
    if (!ctx) return;
    
    if (this.charts.has('profitability')) {
      this.charts.get('profitability').destroy();
    }
    
    const data = this.generateProfitabilityData();
    
    this.charts.set('profitability', new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.strategies,
        datasets: [{
          label: 'ROI %',
          data: data.roi,
          backgroundColor: data.roi.map(v => v >= 0 ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
          borderColor: data.roi.map(v => v >= 0 ? '#10b981' : '#ef4444'),
          borderWidth: 1,
          borderRadius: 4
        }, {
          label: 'Win Rate %',
          data: data.winRate,
          type: 'line',
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          yAxisID: 'y1',
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          y: { title: { display: true, text: 'ROI %', color: '#9ca3af' } },
          y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Win Rate %', color: '#9ca3af' }, min: 0, max: 100, grid: { drawOnChartArea: false } }
        }
      }
    }));
  }
  
  renderVolumeTrendsChart() {
    const ctx = document.getElementById('volume-trends-chart');
    if (!ctx) return;
    
    if (this.charts.has('volume-trends')) {
      this.charts.get('volume-trends').destroy();
    }
    
    const data = this.generateVolumeTrendsData();
    
    this.charts.set('volume-trends', new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Total Volume',
            data: data.volume,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.3,
            yAxisID: 'y'
          },
          {
            label: 'Liquidity',
            data: data.liquidity,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.3,
            yAxisID: 'y1'
          },
          {
            label: 'Active Markets',
            data: data.markets,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            fill: false,
            tension: 0.3,
            borderDash: [5, 5],
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          x: { type: 'time', time: { unit: 'hour' } },
          y: { title: { display: true, text: 'Volume (AUD)', color: '#9ca3af' }, beginAtZero: true },
          y1: { title: { display: true, text: 'Liquidity / Markets', color: '#9ca3af' }, beginAtZero: true, grid: { drawOnChartArea: false } }
        }
      }
    }));
  }
  
  renderKellyChart() {
    const ctx = document.getElementById('kelly-chart');
    if (!ctx) return;
    
    if (this.charts.has('kelly')) {
      this.charts.get('kelly').destroy();
    }
    
    const data = this.generateKellyData();
    
    this.charts.set('kelly', new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Recommended Stakes',
          data: data.points,
          backgroundColor: (ctx) => {
            const kelly = ctx.raw.kelly;
            if (kelly > 3) return '#10b981';
            if (kelly > 1) return '#f59e0b';
            return '#ef4444';
          },
          borderColor: '#1f2937',
          borderWidth: 1,
          pointRadius: (ctx) => Math.max(4, Math.min(20, ctx.raw.kelly * 3)),
          pointHoverRadius: (ctx) => Math.max(8, Math.min(30, ctx.raw.kelly * 4))
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => [
                `Event: ${ctx.raw.event}`,
                `Selection: ${ctx.raw.selection}`,
                `Odds: ${ctx.raw.odds}`,
                `Edge: ${ctx.raw.edge}%`,
                `Kelly Stake: ${ctx.raw.kelly}%`
              ]
            }
          }
        },
        scales: {
          x: { 
            type: 'linear', 
            position: 'bottom',
            title: { display: true, text: 'Edge %', color: '#9ca3af' },
            min: 0
          },
          y: { 
            title: { display: true, text: 'Odds', color: '#9ca3af' },
            min: 1
          }
        }
      }
    }));
  }
  
  // =========================================================================
  // Swarm Performance Chart
  // =========================================================================
  
  updateSwarmPerformance(performance) {
    const ctx = document.getElementById('routing-performance-chart');
    if (!ctx) return;
    
    if (!this.charts.has('routing-performance')) {
      this.charts.set('routing-performance', new Chart(ctx, {
        type: 'line',
        data: { labels: [], datasets: [
          { label: 'Cycle Time (ms)', borderColor: '#3b82f6', data: [], yAxisID: 'y', tension: 0.3 },
          { label: 'Opportunities', borderColor: '#10b981', data: [], yAxisID: 'y1', tension: 0.3 },
          { label: 'Efficiency %', borderColor: '#f59e0b', data: [], yAxisID: 'y1', tension: 0.3 }
        ]},
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } },
          scales: {
            x: { type: 'time', time: { unit: 'second' } },
            y: { title: { display: true, text: 'Cycle Time (ms)', color: '#9ca3af' }, beginAtZero: true },
            y1: { title: { display: true, text: 'Count / %', color: '#9ca3af' }, beginAtZero: true, max: 100, grid: { drawOnChartArea: false } }
          }
        }
      }));
    }
    
    const chart = this.charts.get('routing-performance');
    const latest = performance[performance.length - 1];
    if (latest) {
      const time = new Date(latest.timestamp);
      chart.data.labels.push(time);
      chart.data.datasets[0].data.push(latest.cycleTime);
      chart.data.datasets[1].data.push(latest.opportunitiesFound);
      chart.data.datasets[2].data.push(latest.efficiency);
      
      // Keep last 50 points
      if (chart.data.labels.length > 50) {
        chart.data.labels.shift();
        chart.data.datasets.forEach(d => d.data.shift());
      }
      
      chart.update('none');
    }
  }
  
  // =========================================================================
  // Data Generation (Mock - Replace with real data)
  // =========================================================================
  
  generateOddsTrendData() {
    const labels = [];
    const now = Date.now();
    const hours = this.getTimeframeHours();
    
    for (let i = hours; i >= 0; i--) {
      labels.push(new Date(now - i * 3600000));
    }
    
    const baseOdds = 2.1 + Math.random() * 0.5;
    const best = labels.map(() => baseOdds + (Math.random() - 0.5) * 0.3);
    const avg = labels.map((_, i) => best[i] - 0.05 - Math.random() * 0.1);
    const spread = labels.map((_, i) => (best[i] - avg[i]) * 100);
    
    return { labels, best, avg, spread };
  }
  
  generateMarketEfficiencyData() {
    const markets = ['H2H', 'Line', 'Total', 'First Scorer', 'Anytime Scorer', 'Correct Score', 'HT/FT', 'Margin', 'Exotics', 'Futures'];
    const sports = ['Soccer', 'AFL', 'NRL', 'NBA', 'Tennis', 'Cricket'];
    
    const values = [];
    sports.forEach((sport, si) => {
      markets.forEach((market, mi) => {
        values.push({ x: mi, y: si, v: Math.random() * 12 });
      });
    });
    
    return { markets, sports, values };
  }
  
  generateBookmakerComparisonData() {
    const bookmakers = [
      { name: 'TAB', color: '#0066cc', values: [85, 70, 75, 60, 80, 70] },
      { name: 'Sportsbet', color: '#e60012', values: [90, 85, 80, 90, 85, 80] },
      { name: 'Ladbrokes', color: '#ff6600', values: [80, 90, 85, 75, 70, 75] },
      { name: 'Neds', color: '#00a651', values: [75, 80, 90, 70, 75, 70] },
      { name: 'bet365', color: '#0073b7', values: [95, 95, 90, 85, 90, 85] },
      { name: 'Betfair', color: '#ffd200', values: [100, 80, 85, 70, 75, 80] }
    ];
    
    const metrics = ['Odds Quality', 'Market Depth', 'Speed', 'Reliability', 'Coverage', 'Uptime'];
    
    return { metrics, bookmakers };
  }
  
  generateProfitabilityData() {
    const strategies = ['Best Price', 'Arbitrage', 'Value Betting', 'Multi-Book', 'Kelly Sizing'];
    const roi = [2.3, 0.8, 4.1, 1.5, 3.2];
    const winRate = [52, 98, 48, 55, 51];
    
    return { strategies, roi, winRate };
  }
  
  generateVolumeTrendsData() {
    const labels = [];
    const now = Date.now();
    const hours = this.getTimeframeHours();
    
    for (let i = hours; i >= 0; i--) {
      labels.push(new Date(now - i * 3600000));
    }
    
    const volume = labels.map(() => Math.random() * 500000 + 100000);
    const liquidity = labels.map(() => Math.random() * 100000 + 20000);
    const markets = labels.map(() => Math.floor(Math.random() * 200) + 100);
    
    return { labels, volume, liquidity, markets };
  }
  
  generateKellyData() {
    const points = [];
    const selections = ['Team A Win', 'Team B Win', 'Over 2.5', 'Under 2.5', 'Player X Over', 'Player Y Over', 'Draw', 'Exact Score'];
    
    for (let i = 0; i < 30; i++) {
      const edge = Math.random() * 15;
      const odds = 1.5 + Math.random() * 8;
      const kelly = Math.max(0, ((odds - 1) * (edge / 100 + 1/odds) - 1) / (odds - 1) * 100 * 0.25);
      
      points.push({
        x: edge,
        y: odds,
        kelly: Math.round(kelly * 100) / 100,
        edge: Math.round(edge * 100) / 100,
        odds: Math.round(odds * 100) / 100,
        event: `Event ${i + 1}`,
        selection: selections[Math.floor(Math.random() * selections.length)]
      });
    }
    
    return { points };
  }
  
  getTimeframeHours() {
    switch (this.filters.timeframe) {
      case '1h': return 1;
      case '6h': return 6;
      case '24h': return 24;
      case '7d': return 24 * 7;
      case '30d': return 24 * 30;
      default: return 6;
    }
  }
  
  // =========================================================================
  // Update Methods
  // =========================================================================
  
  updateData(oddsData) {
    // Update historical data for charts
    const now = Date.now();
    oddsData.markets.forEach(market => {
      const key = `${market.sport}-${market.marketId}`;
      if (!this.data.oddsHistory.has(key)) {
        this.data.oddsHistory.set(key, []);
      }
      const history = this.data.oddsHistory.get(key);
      history.push({ timestamp: now, bestOdds: market.bestOdds, avgOdds: market.secondBestOdds });
      if (history.length > 1000) history.shift();
    });
  }
  
  updateFilters(filters) {
    this.filters = { ...this.filters, ...filters };
    this.renderAll();
  }
  
  updateChartType(type) {
    this.chartType = type;
    this.renderOddsTrendChart();
  }
  
  toggleSeries(series) {
    if (this.activeSeries.has(series)) {
      this.activeSeries.delete(series);
    } else {
      this.activeSeries.add(series);
    }
    this.renderOddsTrendChart();
  }
  
  destroy() {
    this.charts.forEach(chart => chart.destroy());
    this.charts.clear();
  }
}

// components/ui-components.js
// ==========================================================================
// BETSONLY - UI Components
// ==========================================================================

import { formatOdds } from '../utils/helpers.js';

export class UIComponents {
  constructor() {
    this.betSlip = [];
    this.oddsFormat = 'decimal';
  }
  
  updateOddsFormat(format) {
    this.oddsFormat = format;
    // Re-render all odds displays
    document.querySelectorAll('[data-odds]').forEach(el => {
      const odds = parseFloat(el.dataset.odds);
      if (!isNaN(odds)) {
        el.textContent = this.formatOdds(odds);
      }
    });
  }
  
  formatOdds(odds) {
    return formatOdds(odds, this.oddsFormat);
  }
  
  openBetSlip() {
    const modal = document.getElementById('bet-slip-modal');
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      this.renderBetSlip();
    }
  }
  
  closeBetSlip() {
    const modal = document.getElementById('bet-slip-modal');
    if (modal) {
      modal.hidden = true;
      document.body.style.overflow = '';
    }
  }
  
  updateBetSlip(betSlip) {
    this.betSlip = betSlip;
    if (!document.getElementById('bet-slip-modal')?.hidden) {
      this.renderBetSlip();
    }
    this.updateBetSlipBadge();
  }
  
  updateBetSlipBadge() {
    // Update any bet slip badge in header
    const badge = document.querySelector('.bet-slip-badge');
    if (badge) {
      badge.textContent = this.betSlip.length;
      badge.style.display = this.betSlip.length > 0 ? 'flex' : 'none';
    }
  }
  
  renderBetSlip() {
    const body = document.getElementById('bet-slip-body');
    const placeBtn = document.getElementById('place-bet');
    const totalStake = this.betSlip.reduce((sum, b) => sum + (b.stake || 0), 0);
    const hasStakes = this.betSlip.some(b => b.stake > 0);
    
    if (this.betSlip.length === 0) {
      body.innerHTML = `
        <div class="bet-slip-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <h3>Bet slip is empty</h3>
          <p>Add selections from any market</p>
        </div>
      `;
      placeBtn.disabled = true;
      return;
    }
    
    body.innerHTML = this.betSlip.map((bet, index) => `
      <div class="bet-slip-item" data-index="${index}">
        <div class="bet-slip-item-info">
          <div class="bet-slip-item-event">${bet.event}</div>
          <div class="bet-slip-item-selection">${bet.market} • ${bet.selection}</div>
        </div>
        <div class="bet-slip-item-odds">${this.formatOdds(bet.odds)}</div>
        <button class="bet-slip-item-remove" data-index="${index}" aria-label="Remove bet">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    `).join('') + `
      <div class="bet-slip-summary">
        <div class="bet-slip-row">
          <label>Total Stake</label>
          <input type="number" class="bet-slip-stake-input" placeholder="Enter total stake" step="0.5" min="0.5" value="${totalStake || ''}" data-total="true">
        </div>
        ${this.betSlip.map((bet, index) => `
          <div class="bet-slip-row">
            <label>${bet.selection}</label>
            <input type="number" class="bet-slip-stake-input" placeholder="Stake" step="0.5" min="0.5" value="${bet.stake || ''}" data-index="${index}">
          </div>
        `).join('')}
        <div class="bet-slip-row total">
          <span>Total Stake</span>
          <span>${this.formatCurrency(totalStake)}</span>
        </div>
        <div class="bet-slip-row total">
          <span>Potential Return</span>
          <span>${this.formatCurrency(this.calculatePotentialReturn())}</span>
        </div>
      </div>
    `;
    
    // Add event listeners
    body.querySelectorAll('.bet-slip-item-remove').forEach(btn => {
      btn.addEventListener('click', () => this.removeFromBetSlip(parseInt(btn.dataset.index)));
    });
    
    body.querySelectorAll('.bet-slip-stake-input').forEach(input => {
      input.addEventListener('input', () => this.updateStake(input));
    });
    
    placeBtn.disabled = !hasStakes;
  }
  
  removeFromBetSlip(index) {
    this.betSlip.splice(index, 1);
    this.renderBetSlip();
    this.updateBetSlipBadge();
  }
  
  updateStake(input) {
    const index = parseInt(input.dataset.index);
    const stake = parseFloat(input.value) || 0;
    
    if (input.dataset.total) {
      // Distribute evenly
      const perBet = stake / this.betSlip.length;
      this.betSlip.forEach(bet => bet.stake = Math.round(perBet * 100) / 100);
    } else if (index >= 0 && index < this.betSlip.length) {
      this.betSlip[index].stake = stake;
    }
    
    this.renderBetSlip();
  }
  
  calculatePotentialReturn() {
    return this.betSlip.reduce((sum, bet) => {
      if (bet.stake > 0) {
        return sum + bet.stake * bet.odds;
      }
      return sum;
    }, 0);
  }
  
  formatCurrency(value) {
    return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2 }).format(value);
  }
  
  showToast(title, message, type = 'info', duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">
        ${this.getToastIcon(type)}
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;
    
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
  
  getToastIcon(type) {
    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
  }
  
  // Loading states
  showSkeleton(container, count = 5) {
    container.innerHTML = Array(count).fill(0).map(() => `
      <div class="skeleton" style="height: 80px; border-radius: var(--radius-lg); margin-bottom: var(--space-3);"></div>
    `).join('');
  }
  
  showEmptyState(container, title, message, icon = '') {
    container.innerHTML = `
      <div class="empty-state">
        ${icon ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${icon}</svg>` : ''}
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `;
  }
  
  // Formatting helpers
  formatNumber(value) {
    return new Intl.NumberFormat('en-AU').format(value);
  }
  
  formatPercent(value) {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  }
  
  formatTime(date) {
    return new Date(date).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
  }
  
  formatDate(date) {
    return new Date(date).toLocaleDateString('en-AU', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  
  getSportIcon(sport) {
    const icons = {
      soccer: '⚽', afl: '🏈', 'rugby-league': '🏉', 'rugby-union': '🏉',
      basketball: '🏀', tennis: '🎾', cricket: '🏏', racing: '🏇',
      golf: '⛳', boxing: '🥊', mma: '🥋', 'american-football': '🏈',
      baseball: '⚾', hockey: '🏒', esports: '🎮'
    };
    return icons[sport] || '🏆';
  }
  
  getSportColor(sport) {
    const colors = {
      soccer: '#22c55e', afl: '#06b6d4', 'rugby-league': '#ef4444', 'rugby-union': '#dc2626',
      basketball: '#f97316', tennis: '#eab308', cricket: '#14b8a6', racing: '#8b5cf6',
      golf: '#84cc16', boxing: '#f43f5e', mma: '#ec4899', 'american-football': '#3b82f6',
      baseball: '#f97316', hockey: '#06b6d4', esports: '#a855f7'
    };
    return colors[sport] || '#6b7280';
  }
}

// app.js
// ==========================================================================
// BETSONLY - Core Application Class
// ==========================================================================

import { EventEmitter } from './utils/event-emitter.js';
import { STORAGE_KEYS, BOOKMAKERS, SPORTS, MARKET_TYPES } from './utils/constants.js';

export class App extends EventEmitter {
  constructor({ oddsService, swarmRouter, chartManager, ui }) {
    super();
    this.oddsService = oddsService;
    this.swarmRouter = swarmRouter;
    this.chartManager = chartManager;
    this.ui = ui;
    
    this.currentView = 'dashboard';
    this.oddsFormat = 'decimal';
    this.filters = {
      sport: '',
      market: '',
      bookmaker: '',
      timeframe: '1h'
    };
    this.pagination = { page: 1, perPage: 50, total: 0 };
    this.betSlip = [];
    this.autoRefresh = true;
    this.refreshInterval = null;
    
    // Bind methods
    this.handleViewChange = this.handleViewChange.bind(this);
    this.handleFormatChange = this.handleFormatChange.bind(this);
    this.handleFilterChange = this.handleFilterChange.bind(this);
    this.handleRefresh = this.handleRefresh.bind(this);
    this.handleBetSlipToggle = this.handleBetSlipToggle.bind(this);
    this.handleAutoRefreshToggle = this.handleAutoRefreshToggle.bind(this);
  }
  
  async init() {
    this.setupEventListeners();
    this.loadPreferences();
    await this.initializeServices();
    this.renderInitialView();
    this.startAutoRefresh();
    this.showToast('Welcome to BETSONLY', 'Real-time odds aggregation active', 'success');
  }
  
  setupEventListeners() {
    // Navigation
    document.querySelectorAll('[data-view]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleViewChange(e.currentTarget.dataset.view);
      });
    });
    
    // Odds format
    document.querySelectorAll('.format-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.handleFormatChange(e.currentTarget.dataset.format);
      });
    });
    
    // Refresh button
    document.getElementById('refresh-btn')?.addEventListener('click', this.handleRefresh);
    
    // Filters
    document.getElementById('sport-filter')?.addEventListener('change', (e) => this.handleFilterChange('sport', e.target.value));
    document.getElementById('market-filter')?.addEventListener('change', (e) => this.handleFilterChange('market', e.target.value));
    document.getElementById('bookmaker-filter')?.addEventListener('change', (e) => this.handleFilterChange('bookmaker', e.target.value));
    document.getElementById('time-filter')?.addEventListener('change', (e) => this.handleFilterChange('timeframe', e.target.value));
    
    // Chart filters
    document.getElementById('chart-sport')?.addEventListener('change', (e) => this.chartManager.updateFilters({ sport: e.target.value }));
    document.getElementById('chart-timeframe')?.addEventListener('change', (e) => this.chartManager.updateFilters({ timeframe: e.target.value }));
    document.getElementById('chart-type')?.addEventListener('change', (e) => this.chartManager.updateChartType(e.target.value));
    
    // Chart series toggles
    document.querySelectorAll('.chart-control-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const series = e.currentTarget.dataset.series;
        this.chartManager.toggleSeries(series);
        this.updateChartControls(series);
      });
    });
    
    // Market tabs
    document.querySelectorAll('.market-tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.switchMarketTab(e.currentTarget.id.replace('tab-', '')));
    });
    
    // Live betting
    document.getElementById('live-sport')?.addEventListener('change', (e) => this.filterLiveEvents(e.target.value));
    document.getElementById('auto-refresh-toggle')?.addEventListener('click', this.handleAutoRefreshToggle);
    
    // Swarm controls
    document.getElementById('start-swarm')?.addEventListener('click', () => this.swarmRouter.start());
    document.getElementById('stop-swarm')?.addEventListener('click', () => this.swarmRouter.stop());
    document.getElementById('reset-swarm')?.addEventListener('click', () => this.swarmRouter.reset());
    document.querySelectorAll('input[name="strategy"]').forEach(input => {
      input.addEventListener('change', (e) => this.swarmRouter.setStrategy(e.target.value));
    });
    document.getElementById('min-edge')?.addEventListener('input', (e) => {
      document.getElementById('min-edge-value').textContent = `${parseFloat(e.target.value).toFixed(1)}%`;
      this.swarmRouter.setMinEdge(parseFloat(e.target.value));
    });
    document.getElementById('max-stake')?.addEventListener('input', (e) => {
      document.getElementById('max-stake-value').textContent = `${e.target.value}%`;
      this.swarmRouter.setMaxStake(parseInt(e.target.value));
    });
    document.getElementById('confidence')?.addEventListener('input', (e) => {
      document.getElementById('confidence-value').textContent = `${e.target.value}%`;
      this.swarmRouter.setConfidence(parseInt(e.target.value));
    });
    
    // Bet slip
    document.getElementById('close-bet-slip')?.addEventListener('click', () => this.ui.closeBetSlip());
    document.getElementById('clear-bet-slip')?.addEventListener('click', () => this.clearBetSlip());
    document.getElementById('place-bet')?.addEventListener('click', () => this.placeBet());
    document.getElementById('bet-slip-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.ui.closeBetSlip();
    });
    
    // Export
    document.getElementById('export-odds')?.addEventListener('click', () => this.exportOdds());
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.ui.closeBetSlip();
      if (e.key === 'r' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.handleRefresh(); }
      if (e.key === 'b' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.ui.openBetSlip(); }
    });
    
    // Service events
    this.oddsService.on('odds:updated', (data) => this.onOddsUpdated(data));
    this.oddsService.on('connection:change', (status) => this.updateConnectionStatus(status));
    this.swarmRouter.on('swarm:update', (data) => this.onSwarmUpdate(data));
    this.swarmRouter.on('opportunity:found', (opp) => this.onOpportunityFound(opp));
  }
  
  async initializeServices() {
    // Initialize odds service with bookmakers
    await this.oddsService.initialize(BOOKMAKERS);
    
    // Initialize swarm router
    this.swarmRouter.initialize();
    
    // Initialize charts
    this.chartManager.initialize();
    
    // Populate filter options
    this.populateFilters();
    
    // Load initial data
    await this.oddsService.fetchAllOdds();
  }
  
  populateFilters() {
    // Sports
    const sportFilter = document.getElementById('sport-filter');
    const liveSportFilter = document.getElementById('live-sport');
    const chartSportFilter = document.getElementById('chart-sport');
    
    const sports = this.oddsService.getAvailableSports();
    const sportOptions = sports.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    
    [sportFilter, liveSportFilter, chartSportFilter].forEach(select => {
      if (select) select.innerHTML = `<option value="">All Sports</option>${sportOptions}`;
    });
    
    // Markets
    const marketFilter = document.getElementById('market-filter');
    const markets = this.oddsService.getAvailableMarkets();
    const marketOptions = markets.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    if (marketFilter) marketFilter.innerHTML = `<option value="">All Markets</option>${marketOptions}`;
    
    // Bookmakers
    const bookmakerFilter = document.getElementById('bookmaker-filter');
    const bookmakers = this.oddsService.getAvailableBookmakers();
    const bookmakerOptions = bookmakers.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    if (bookmakerFilter) bookmakerFilter.innerHTML = `<option value="">All Bookmakers</option>${bookmakerOptions}`;
    
    // Bookmaker toggles for swarm
    this.populateBookmakerToggles(bookmakers);
  }
  
  populateBookmakerToggles(bookmakers) {
    const container = document.getElementById('bookmaker-toggles');
    if (!container) return;
    
    container.innerHTML = bookmakers.map(b => `
      <label class="bookmaker-toggle active" data-bookmaker="${b.id}">
        <input type="checkbox" checked value="${b.id}">
        <span>${b.name}</span>
      </label>
    `).join('');
    
    container.querySelectorAll('.bookmaker-toggle').forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        if (e.target.type === 'checkbox') return;
        const input = toggle.querySelector('input');
        input.checked = !input.checked;
        toggle.classList.toggle('active', input.checked);
        this.swarmRouter.setBookmakerEnabled(toggle.dataset.bookmaker, input.checked);
      });
      toggle.querySelector('input').addEventListener('change', (e) => {
        toggle.classList.toggle('active', e.target.checked);
        this.swarmRouter.setBookmakerEnabled(toggle.dataset.bookmaker, e.target.checked);
      });
    });
  }
  
  renderInitialView() {
    this.showView(this.currentView);
    this.updateActiveNav();
    this.ui.updateOddsFormat(this.oddsFormat);
  }
  
  showView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(viewName);
    if (view) view.classList.add('active');
    this.currentView = viewName;
    this.updateActiveNav();
    
    // Trigger view-specific rendering
    switch (viewName) {
      case 'dashboard': this.renderDashboard(); break;
      case 'odds': this.renderOddsTable(); break;
      case 'swarm': this.renderSwarmView(); break;
      case 'charts': this.chartManager.renderAll(); break;
      case 'markets': this.renderMarkets(); break;
      case 'live': this.renderLiveEvents(); break;
    }
  }
  
  updateActiveNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.view === this.currentView);
    });
  }
  
  handleViewChange(view) {
    if (view !== this.currentView) {
      this.showView(view);
      this.savePreferences();
    }
  }
  
  handleFormatChange(format) {
    this.oddsFormat = format;
    document.querySelectorAll('.format-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.format === format);
      btn.setAttribute('aria-pressed', btn.dataset.format === format);
    });
    this.ui.updateOddsFormat(format);
    this.savePreferences();
    
    // Re-render current view with new format
    if (this.currentView === 'odds') this.renderOddsTable();
    if (this.currentView === 'dashboard') this.renderDashboard();
    if (this.currentView === 'markets') this.renderMarkets();
    if (this.currentView === 'live') this.renderLiveEvents();
  }
  
  handleFilterChange(filter, value) {
    this.filters[filter] = value;
    this.pagination.page = 1;
    
    if (this.currentView === 'odds') this.renderOddsTable();
    if (this.currentView === 'charts') this.chartManager.updateFilters({ [filter]: value });
    if (this.currentView === 'live') this.filterLiveEvents(value);
    
    this.savePreferences();
  }
  
  async handleRefresh() {
    const btn = document.getElementById('refresh-btn');
    btn?.classList.add('loading');
    btn?.setAttribute('disabled', 'true');
    
    try {
      await this.oddsService.fetchAllOdds();
      this.showToast('Refreshed', 'Odds updated successfully', 'success');
    } catch (error) {
      this.showToast('Error', 'Failed to refresh odds', 'error');
    } finally {
      btn?.classList.remove('loading');
      btn?.removeAttribute('disabled');
    }
  }
  
  handleAutoRefreshToggle() {
    this.autoRefresh = !this.autoRefresh;
    const btn = document.getElementById('auto-refresh-toggle');
    const span = btn?.querySelector('span');
    const icon = btn?.querySelector('svg');
    
    if (this.autoRefresh) {
      btn?.classList.remove('btn-secondary');
      btn?.classList.add('btn-primary');
      span.textContent = 'Auto Refresh: ON';
      this.startAutoRefresh();
    } else {
      btn?.classList.remove('btn-primary');
      btn?.classList.add('btn-secondary');
      span.textContent = 'Auto Refresh: OFF';
      this.stopAutoRefresh();
    }
  }
  
  startAutoRefresh() {
    if (this.refreshInterval) return;
    this.refreshInterval = setInterval(() => {
      if (this.autoRefresh && !document.hidden) {
        this.oddsService.fetchAllOdds().catch(console.error);
      }
    }, 30000); // 30 seconds
  }
  
  stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }
  
  onOddsUpdated(data) {
    this.updateMetrics(data);
    
    if (this.currentView === 'dashboard') this.renderDashboard();
    if (this.currentView === 'odds') this.renderOddsTable();
    if (this.currentView === 'markets') this.renderMarkets();
    if (this.currentView === 'live') this.renderLiveEvents();
    if (this.currentView === 'charts') this.chartManager.updateData(data);
    
    this.updateLastUpdateTime();
  }
  
  updateMetrics(data) {
    const markets = data.markets || [];
    const events = data.events || [];
    const liveEvents = events.filter(e => e.status === 'live');
    
    document.getElementById('total-markets').textContent = markets.length.toLocaleString();
    document.getElementById('live-events').textContent = liveEvents.length;
    
    const bestOddsCount = markets.filter(m => m.bestOdds && m.edge > 1).length;
    document.getElementById('best-odds-count').textContent = bestOddsCount;
    
    const swarmEfficiency = this.swarmRouter.getEfficiency();
    document.getElementById('swarm-efficiency').textContent = `${swarmEfficiency}%`;
  }
  
  updateLastUpdateTime() {
    const el = document.getElementById('last-update');
    if (el) el.textContent = 'Just now';
  }
  
  updateConnectionStatus(status) {
    const indicator = document.querySelector('.status-indicator');
    const text = document.querySelector('.status-text');
    
    if (indicator && text) {
      indicator.className = 'status-indicator ' + status;
      text.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    }
  }
  
  onSwarmUpdate(data) {
    this.renderSwarmNodes(data.nodes);
    this.updateSwarmHealth(data.health);
    this.renderActivityLog(data.activity);
    this.chartManager.updateSwarmPerformance(data.performance);
  }
  
  onOpportunityFound(opportunity) {
    this.showToast(
      'Arbitrage Opportunity',
      `${opportunity.event} - ${opportunity.edge.toFixed(2)}% edge`,
      'success',
      10000
    );
    this.addToBetSlip(opportunity);
  }
  
  renderDashboard() {
    this.renderArbitrageTable();
    this.renderSwarmStatus();
    this.chartManager.renderDashboardCharts();
  }
  
  renderArbitrageTable() {
    const tbody = document.getElementById('arbitrage-body');
    if (!tbody) return;
    
    const opportunities = this.oddsService.getArbitrageOpportunities(1.0);
    
    if (opportunities.length === 0) {
      tbody.innerHTML = `
        <tr><td colspan="6" class="empty-state" style="padding: var(--space-8);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <h3>No arbitrage opportunities</h3>
          <p>Minimum edge threshold: 1%</p>
        </td></tr>
      `;
      return;
    }
    
    tbody.innerHTML = opportunities.slice(0, 10).map(opp => `
      <tr class="arb-row" data-event="${opp.eventId}">
        <td>
          <div class="event-info">
            <span class="event-name">${opp.event}</span>
            <span class="event-time">${this.formatTime(opp.startTime)}</span>
          </div>
        </td>
        <td><span class="market-badge">${opp.market}</span></td>
        <td class="odds-col">${this.formatOdds(opp.bestOdds)}</td>
        <td><span class="bookmaker-badge">${opp.bestBookmaker}</span></td>
        <td class="edge-col positive">${opp.edge.toFixed(2)}%</td>
        <td><button class="btn-icon" data-action="add-to-slip" data-event="${opp.eventId}" aria-label="Add to bet slip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></td>
      </tr>
    `).join('');
    
    // Add click handlers
    tbody.querySelectorAll('[data-action="add-to-slip"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opp = opportunities.find(o => o.eventId === btn.dataset.event);
        if (opp) this.addToBetSlip(opp);
      });
    });
  }
  
  renderSwarmStatus() {
    const health = this.swarmRouter.getHealth();
    this.updateSwarmHealth(health);
    this.renderSwarmNodes(this.swarmRouter.getNodes());
  }
  
  updateSwarmHealth(health) {
    const dot = document.querySelector('.health-dot');
    const text = document.querySelector('.health-text');
    
    if (dot && text) {
      dot.className = 'health-dot ' + health.status;
      text.textContent = health.message;
    }
  }
  
  renderSwarmNodes(nodes) {
    const container = document.getElementById('swarm-nodes');
    if (!container) return;
    
    container.innerHTML = nodes.map(node => `
      <div class="swarm-node ${node.active ? 'active' : ''}" data-node="${node.id}">
        <div class="swarm-node-header">
          <span class="swarm-node-name">${node.name}</span>
          <span class="swarm-node-status ${node.status}"></span>
        </div>
        <div class="swarm-node-stats">
          <span>Requests: ${node.requests}</span>
          <span>Success: ${node.successRate}%</span>
          <span>Latency: ${node.latency}ms</span>
        </div>
      </div>
    `).join('');
  }
  
  renderActivityLog(activity) {
    const container = document.getElementById('activity-log');
    if (!container) return;
    
    const entries = activity.slice(-50).reverse().map(entry => `
      <div class="activity-entry">
        <span class="activity-time">${this.formatTime(entry.timestamp)}</span>
        <span class="activity-agent">[${entry.agent}]</span>
        <span class="activity-action">${entry.action}</span>
        <span class="activity-result">${entry.result}</span>
      </div>
    `).join('');
    
    container.innerHTML = entries;
  }
  
  renderSwarmView() {
    this.renderSwarmStatus();
    this.swarmRouter.renderVisualization();
  }
  
  renderOddsTable() {
    const tbody = document.getElementById('odds-comparison-body');
    if (!tbody) return;
    
    let markets = this.oddsService.getFilteredMarkets(this.filters);
    
    // Pagination
    this.pagination.total = markets.length;
    const start = (this.pagination.page - 1) * this.pagination.perPage;
    markets = markets.slice(start, start + this.pagination.perPage);
    
    if (markets.length === 0) {
      tbody.innerHTML = `
        <tr><td colspan="9" class="empty-state" style="padding: var(--space-8);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <h3>No markets found</h3>
          <p>Try adjusting your filters</p>
        </td></tr>
      `;
      this.renderPagination();
      return;
    }
    
    tbody.innerHTML = markets.map(market => `
      <tr data-market="${market.id}">
        <td>
          <div class="event-info">
            <span class="event-name">${market.event}</span>
            <span class="event-time">${this.formatTime(market.startTime)}</span>
          </div>
        </td>
        <td><span class="sport-badge" style="background: ${this.getSportColor(market.sport)}20; color: ${this.getSportColor(market.sport)}">${market.sport}</span></td>
        <td>${market.marketName}</td>
        <td class="odds-col">
          <div class="odds-cell">
            <span class="odds-value odds-best">${this.formatOdds(market.bestOdds)}</span>
            <span class="bookmaker-badge">${market.bestBookmaker}</span>
          </div>
        </td>
        <td class="bookmaker-col">${market.bestBookmaker}</td>
        <td class="odds-col">
          <div class="odds-cell">
            <span class="odds-value">${this.formatOdds(market.secondBestOdds)}</span>
            <span class="bookmaker-badge">${market.secondBestBookmaker}</span>
          </div>
        </td>
        <td class="bookmaker-col">${market.secondBestBookmaker}</td>
        <td class="edge-col ${market.edge > 0 ? 'positive' : 'negative'}">${market.edge > 0 ? '+' : ''}${market.edge.toFixed(2)}%</td>
        <td><button class="btn-icon" data-action="add-to-slip" data-market="${market.id}" aria-label="Add to bet slip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></td>
      </tr>
    `).join('');
    
    // Add click handlers
    tbody.querySelectorAll('[data-action="add-to-slip"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const market = markets.find(m => m.id === btn.dataset.market);
        if (market) this.addToBetSlip(market);
      });
    });
    
    this.renderPagination();
  }
  
  renderPagination() {
    const container = document.getElementById('odds-pagination');
    if (!container) return;
    
    const totalPages = Math.ceil(this.pagination.total / this.pagination.perPage);
    if (totalPages <= 1) { container.innerHTML = ''; return; }
    
    let html = '';
    html += `<button class="pagination-btn" data-page="${this.pagination.page - 1}" ${this.pagination.page === 1 ? 'disabled' : ''} aria-label="Previous"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg></button>`;
    
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= this.pagination.page - 1 && i <= this.pagination.page + 1)) {
        html += `<button class="pagination-btn ${i === this.pagination.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
      } else if (i === this.pagination.page - 2 || i === this.pagination.page + 2) {
        html += `<span class="pagination-ellipsis">...</span>`;
      }
    }
    
    html += `<button class="pagination-btn" data-page="${this.pagination.page + 1}" ${this.pagination.page === totalPages ? 'disabled' : ''} aria-label="Next"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></button>`;
    
    container.innerHTML = html;
    
    container.querySelectorAll('.pagination-btn[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.pagination.page = parseInt(btn.dataset.page);
        this.renderOddsTable();
      });
    });
  }
  
  renderMarkets() {
    const categories = {
      popular: this.oddsService.getPopularMarkets(),
      match: this.oddsService.getMatchMarkets(),
      player: this.oddsService.getPlayerPropMarkets(),
      exotic: this.oddsService.getExoticMarkets(),
      futures: this.oddsService.getFuturesMarkets(),
      live: this.oddsService.getLiveMarkets()
    };
    
    Object.entries(categories).forEach(([key, markets]) => {
      const container = document.getElementById(`${key}-markets`);
      if (container) container.innerHTML = this.renderMarketCards(markets);
    });
  }
  
  renderMarketCards(markets) {
    if (markets.length === 0) return '<div class="empty-state"><h3>No markets available</h3></div>';
    
    return markets.map(market => `
      <article class="market-card" data-market="${market.id}">
        <div class="market-card-header">
          <div class="market-sport">
            <div class="market-sport-icon" style="background: ${this.getSportColor(market.sport)}">${market.sport.charAt(0)}</div>
            <span class="market-sport-name">${market.sport}</span>
          </div>
          <span class="market-type">${market.marketType}</span>
        </div>
        <div class="market-card-body">
          <div class="market-event">${market.event}</div>
          <div class="market-selections">
            ${market.selections.slice(0, 4).map(sel => `
              <div class="selection">
                <span class="selection-name">${sel.name}</span>
                <span class="selection-odds">${this.formatOdds(sel.odds)}</span>
              </div>
            `).join('')}
            ${market.selections.length > 4 ? `<span class="selection">+${market.selections.length - 4} more</span>` : ''}
          </div>
        </div>
        <div class="market-card-footer">
          <span class="market-bookmaker">Best: ${market.bestBookmaker}</span>
          <span class="market-edge">${market.edge > 0 ? '+' : ''}${market.edge.toFixed(2)}% edge</span>
        </div>
      </article>
    `).join('');
  }
  
  switchMarketTab(category) {
    document.querySelectorAll('.market-tab').forEach(tab => {
      const isActive = tab.id === `tab-${category}`;
      tab.setAttribute('aria-selected', isActive);
      tab.classList.toggle('active', isActive);
      tab.tabIndex = isActive ? 0 : -1;
    });
    
    document.querySelectorAll('.tab-panel').forEach(panel => {
      const isActive = panel.id === `panel-${category}`;
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    });
  }
  
  renderLiveEvents() {
    const container = document.getElementById('live-events-container');
    if (!container) return;
    
    const events = this.oddsService.getLiveEvents(this.filters.sport);
    
    document.getElementById('live-events-count').textContent = events.length;
    document.getElementById('live-markets-count').textContent = events.reduce((sum, e) => sum + e.markets.length, 0);
    
    if (events.length === 0) {
      container.innerHTML = '<div class="empty-state" style="grid-column: 1/-1;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg><h3>No live events</h3><p>Check back when matches are in progress</p></div>';
      return;
    }
    
    container.innerHTML = events.map(event => `
      <article class="live-event" data-event="${event.id}">
        <header class="live-event-header">
          <span class="live-indicator">LIVE</span>
          <div class="live-event-sport">
            <div class="market-sport-icon" style="background: ${this.getSportColor(event.sport)}; width: 28px; height: 28px;">${event.sport.charAt(0)}</div>
            <span class="live-event-teams">${event.homeTeam} vs ${event.awayTeam}</span>
            <span class="live-event-score">${event.homeScore} - ${event.awayScore}</span>
          </div>
          <span class="live-event-time">${event.timeRemaining}</span>
        </header>
        <div class="live-markets">
          ${event.markets.slice(0, 3).map(market => `
            <div class="live-market">
              <div class="live-market-header">
                <span class="live-market-name">${market.name}</span>
                <span>${market.selections.length} selections</span>
              </div>
              <div class="live-selections">
                ${market.selections.slice(0, 3).map(sel => `
                  <button class="live-selection" data-market="${market.id}" data-selection="${sel.id}" data-odds="${sel.odds}">
                    <span class="live-selection-name">${sel.name}</span>
                    <span class="live-selection-odds ${sel.trend}">${this.formatOdds(sel.odds)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </article>
    `).join('');
    
    // Add click handlers for live selections
    container.querySelectorAll('.live-selection').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const selection = {
          event: btn.closest('.live-event').querySelector('.live-event-teams').textContent,
          market: btn.closest('.live-market').querySelector('.live-market-name').textContent,
          selection: btn.dataset.selection,
          odds: parseFloat(btn.dataset.odds),
          bookmaker: 'Live',
          live: true
        };
        this.addToBetSlip(selection);
        
        // Visual feedback
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => btn.style.transform = '', 100);
      });
    });
  }
  
  filterLiveEvents(sport) {
    this.filters.sport = sport;
    this.renderLiveEvents();
  }
  
  addToBetSlip(item) {
    const existing = this.betSlip.find(b => b.id === item.id || (b.event === item.event && b.selection === item.selection));
    if (existing) {
      this.showToast('Already added', 'This selection is already in your bet slip', 'warning');
      return;
    }
    
    const betItem = {
      id: item.id || `${item.event}-${item.selection}-${Date.now()}`,
      event: item.event,
      market: item.market,
      selection: item.selection,
      odds: item.odds,
      bookmaker: item.bestBookmaker || item.bookmaker,
      stake: 0,
      live: item.live || false
    };
    
    this.betSlip.push(betItem);
    this.ui.updateBetSlip(this.betSlip);
    this.ui.openBetSlip();
    this.showToast('Added to bet slip', `${item.selection} @ ${this.formatOdds(item.odds)}`, 'success');
  }
  
  clearBetSlip() {
    this.betSlip = [];
    this.ui.updateBetSlip(this.betSlip);
    this.showToast('Cleared', 'Bet slip has been cleared', 'info');
  }
  
  placeBet() {
    const validBets = this.betSlip.filter(b => b.stake > 0);
    if (validBets.length === 0) {
      this.showToast('No stakes', 'Please enter stake amounts', 'warning');
      return;
    }
    
    // Simulate bet placement
    this.showToast('Bets placed', `${validBets.length} bet(s) submitted successfully`, 'success');
    this.clearBetSlip();
    this.ui.closeBetSlip();
  }
  
  exportOdds() {
    const markets = this.oddsService.getFilteredMarkets(this.filters);
    const headers = ['Event', 'Sport', 'Market', 'Best Odds', 'Bookmaker', '2nd Best Odds', 'Bookmaker', 'Edge %'];
    const rows = markets.map(m => [
      m.event, m.sport, m.marketName,
      this.formatOdds(m.bestOdds), m.bestBookmaker,
      this.formatOdds(m.secondBestOdds), m.secondBestBookmaker,
      m.edge.toFixed(2)
    ]);
    
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bets-only-odds-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showToast('Exported', `${markets.length} markets exported to CSV`, 'success');
  }
  
  updateChartControls(activeSeries) {
    document.querySelectorAll('.chart-control-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.series === activeSeries);
      btn.setAttribute('aria-pressed', btn.dataset.series === activeSeries);
    });
  }
  
  loadPreferences() {
    try {
      const prefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFERENCES) || '{}');
      this.oddsFormat = prefs.oddsFormat || 'decimal';
      this.filters = { ...this.filters, ...prefs.filters };
      this.autoRefresh = prefs.autoRefresh !== false;
    } catch (e) {
      console.warn('Failed to load preferences:', e);
    }
  }
  
  savePreferences() {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify({
        oddsFormat: this.oddsFormat,
        filters: this.filters,
        autoRefresh: this.autoRefresh
      }));
    } catch (e) {
      console.warn('Failed to save preferences:', e);
    }
  }
  
  showToast(title, message, type = 'info', duration = 5000) {
    this.ui.showToast(title, message, type, duration);
  }
  
  formatOdds(odds) {
    return this.ui.formatOdds(odds, this.oddsFormat);
  }
  
  formatTime(date) {
    const d = new Date(date);
    const now = new Date();
    const diff = d - now;
    
    if (diff < 0) return 'Live';
    if (diff < 60000) return 'Starting soon';
    if (diff < 3600000) return `${Math.round(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.round(diff / 3600000)}h`;
    return d.toLocaleDateString();
  }
  
  getSportColor(sport) {
    const colors = {
      soccer: '#22c55e', basketball: '#f97316', tennis: '#eab308',
      cricket: '#14b8a6', rugby: '#ef4444', afl: '#06b6d4',
      racing: '#8b5cf6', golf: '#84cc16', boxing: '#f43f5e',
      mma: '#ec4899', 'american-football': '#3b82f6', baseball: '#f97316',
      hockey: '#06b6d4', esports: '#a855f7'
    };
    return colors[sport.toLowerCase()] || '#6b7280';
  }
}

// main.js
// ==========================================================================
// BETSONLY - Main Entry Point
// ==========================================================================

import { App } from './app.js';
import { OddsService } from './services/odds-service.js';
import { SwarmRouter } from './services/swarm-router.js';
import { ChartManager } from './charts/chart-manager.js';
import { UIComponents } from './components/ui-components.js';
import { formatOdds, formatPercent, debounce, throttle } from './utils/helpers.js';

// Initialize core services
const oddsService = new OddsService();
const swarmRouter = new SwarmRouter(oddsService);
const chartManager = new ChartManager();
const ui = new UIComponents();

// Initialize and start the application
const app = new App({
  oddsService,
  swarmRouter,
  chartManager,
  ui
});

app.init();

// Global access for debugging
window.BETSONLY = {
  app,
  oddsService,
  swarmRouter,
  chartManager,
  ui,
  utils: { formatOdds, formatPercent, debounce, throttle }
};

// Handle page visibility for auto-refresh
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    oddsService.refresh();
  }
});

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed - not critical
    });
  });
}

