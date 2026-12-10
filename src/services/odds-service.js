// ==========================================================================
// BETSONLY - Odds Service
// ==========================================================================

import { EventEmitter } from '../utils/event-emitter.js';
import { BOOKMAKERS, SPORTS, MARKET_TYPES, REFRESH_INTERVALS } from '../utils/constants.js';
import { 
  formatOdds, parseOdds, calculateImpliedProbability, calculateOverround, 
  calculateArbitrage, kellyCriterion, generateId, debounce, throttle, randomBetween 
} from '../utils/helpers.js';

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