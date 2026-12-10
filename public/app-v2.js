/* ==========================================================================
   ONLYBETS - Application Core (v2.0)
   Complete rewrite with modular architecture
   ========================================================================== */

(function() {
  'use strict';

  // ==========================================================================
  // UTILITIES
  // ==========================================================================

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const create = (tag, attrs = {}, ...children) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k.startsWith('on') && typeof v === 'function') {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k === 'class') {
        el.className = v;
      } else if (k === 'style' && typeof v === 'object') {
        Object.assign(el.style, v);
      } else {
        el.setAttribute(k, v);
      }
    });
    children.flat().forEach(c => {
      if (c instanceof Node) el.appendChild(c);
      else if (c !== null && c !== undefined) el.appendChild(document.createTextNode(c));
    });
    return el;
  };

  const debounce = (fn, ms) => {
    let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
  };

  const throttle = (fn, ms) => {
    let last = 0; return (...args) => { const now = Date.now(); if (now - last >= ms) { last = now; fn(...args); } };
  };

  const formatOdds = (odds, format = 'decimal') => {
    if (!odds || isNaN(odds)) return '-';
    switch (format) {
      case 'american': return odds >= 2 ? `+${Math.round((odds - 1) * 100)}` : `-${Math.round(100 / (odds - 1))}`;
      case 'fractional': {
        const num = Math.round((odds - 1) * 100), den = 100;
        const gcd = (a, b) => b ? gcd(b, a % b) : a; const g = gcd(num, den);
        return `${num/g}/${den/g}`;
      }
      default: return odds.toFixed(2);
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2 }).format(val || 0);
  const formatNumber = (val) => new Intl.NumberFormat('en-AU').format(val || 0);
  const formatPercent = (val) => (val > 0 ? '+' : '') + val.toFixed(2) + '%';

  const getSportColor = (sport) => {
    const colors = {
      soccer: '#22c55e', afl: '#06b6d4', 'rugby-league': '#ef4444', 'rugby-union': '#dc2626',
      basketball: '#f97316', tennis: '#eab308', cricket: '#14b8a6', racing: '#8b5cf6',
      golf: '#84cc16', boxing: '#f43f5e', mma: '#ec4899', 'american-football': '#3b82f6',
      baseball: '#f97316', hockey: '#06b6d4', esports: '#a855f7', darts: '#f43f5e',
      snooker: '#14b8a6', cycling: '#22c55e', motorsport: '#ef4444'
    };
    return colors[sport.toLowerCase()] || '#6b7280';
  };

  const getSportIcon = (sport) => {
    const icons = { soccer: '⚽', afl: '🏈', 'rugby-league': '🏉', 'rugby-union': '🏉', basketball: '🏀', tennis: '🎾', cricket: '🏏', racing: '🏇', golf: '⛳', boxing: '🥊', mma: '🥋', 'american-football': '🏈', baseball: '⚾', hockey: '🏒', esports: '🎮', darts: '🎯', snooker: '🎱', cycling: '🚴', motorsport: '🏁' };
    return icons[sport.toLowerCase()] || '🏆';
  };

  // ==========================================================================
  // EVENT EMITTER
  // ==========================================================================

  class EventEmitter {
    constructor() { this.events = new Map(); }
    on(event, listener) { if (!this.events.has(event)) this.events.set(event, []); this.events.get(event).push(listener); return () => this.off(event, listener); }
    off(event, listener) { if (!this.events.has(event)) return; const arr = this.events.get(event); const i = arr.indexOf(listener); if (i > -1) arr.splice(i, 1); }
    emit(event, data) { if (!this.events.has(event)) return; this.events.get(event).forEach(l => l(data)); }
  }

  // ==========================================================================
  // DATA SERVICES
  // ==========================================================================

  class OddsService extends EventEmitter {
    constructor() {
      super();
      this.bookmakers = new Map();
      this.markets = [];
      this.allEvents = [];
      this.arbitrageOpportunities = [];
      this.lastUpdate = null;
      this.mockMode = true;
      this.refreshInterval = null;
      this.connectionStatus = 'connecting';
    }

    async initialize(bookmakers) {
      bookmakers.forEach(b => this.bookmakers.set(b.id, b));
      this.updateConnectionStatus('connected');
      await this.fetchAllOdds();
      this.startAutoRefresh();
    }

    startAutoRefresh() {
      if (this.refreshInterval) return;
      this.refreshInterval = setInterval(() => {
        if (this.mockMode && !document.hidden) this.fetchAllOdds().catch(console.error);
      }, 30000);
    }

    stopAutoRefresh() {
      if (this.refreshInterval) { clearInterval(this.refreshInterval); this.refreshInterval = null; }
    }

    async fetchAllOdds() {
      if (this.mockMode) {
        this.generateMockEvents();
        this.generateMockMarkets();
        this.calculateArbitrage();
        this.emit('odds:updated', { markets: this.markets, events: this.allEvents });
      }
    }

    generateMockEvents() {
      const sports = ['soccer', 'afl', 'rugby-league', 'basketball', 'tennis', 'cricket', 'racing', 'boxing'];
      const teams = {
        soccer: ['Manchester United', 'Liverpool', 'Arsenal', 'Chelsea', 'Manchester City', 'Tottenham', 'Newcastle', 'Brighton', 'Aston Villa', 'West Ham'],
        afl: ['Collingwood', 'Carlton', 'Essendon', 'Richmond', 'Melbourne', 'Geelong', 'Sydney', 'Brisbane', 'Port Adelaide', 'Western Bulldogs'],
        'rugby-league': ['Penrith Panthers', 'Melbourne Storm', 'Sydney Roosters', 'Brisbane Broncos', 'Cronulla Sharks', 'Newcastle Knights', 'Canberra Raiders', 'Parramatta Eels'],
        basketball: ['Lakers', 'Warriors', 'Celtics', 'Heat', 'Bucks', 'Suns', 'Nuggets', 'Clippers', '76ers', 'Mavericks'],
        tennis: ['Djokovic', 'Alcaraz', 'Medvedev', 'Sinner', 'Rune', 'Tsitsipas', 'Zverev', 'Rublev', 'Hurkacz', 'Fritz'],
        cricket: ['Australia', 'India', 'England', 'Pakistan', 'South Africa', 'New Zealand', 'Sri Lanka', 'Bangladesh'],
        racing: ['Race 1', 'Race 2', 'Race 3', 'Race 4', 'Race 5', 'Race 6', 'Race 7', 'Race 8'],
        boxing: ['Fury vs Usyk', 'Canelo vs Charlo', 'Inoue vs Fulton', 'Davis vs Garcia', 'Spence vs Crawford']
      };

      this.allEvents = [];
      const now = Date.now();

      sports.forEach(sport => {
        const sportTeams = teams[sport] || ['Team A', 'Team B', 'Team C', 'Team D'];
        const count = sport === 'racing' ? 8 : Math.floor(Math.random() * 6) + 4;
        
        for (let i = 0; i < count; i++) {
          const t1 = sportTeams[Math.floor(Math.random() * sportTeams.length)];
          let t2 = sportTeams[Math.floor(Math.random() * sportTeams.length)];
          while (t2 === t1) t2 = sportTeams[Math.floor(Math.random() * sportTeams.length)];
          
          const startOffset = Math.random() * 7 * 24 * 60 * 60 * 1000; // Next 7 days
          const isLive = Math.random() < 0.15;
          
          this.allEvents.push({
            id: `evt_${sport}_${i}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            sport,
            homeTeam: t1,
            awayTeam: t2,
            event: `${t1} vs ${t2}`,
            startTime: isLive ? now - Math.random() * 3600000 : now + startOffset,
            status: isLive ? 'live' : 'upcoming',
            homeScore: isLive ? Math.floor(Math.random() * 3) : 0,
            awayScore: isLive ? Math.floor(Math.random() * 3) : 0,
            timeRemaining: isLive ? `${Math.floor(Math.random() * 90)}'` : null,
            league: sport === 'soccer' ? 'Premier League' : sport === 'afl' ? 'AFL' : sport === 'basketball' ? 'NBA' : sport === 'tennis' ? 'ATP' : 'League'
          });
        }
      });
    }

    generateMockMarkets() {
      const marketTypes = [
        { id: 'h2h', name: 'Head to Head', category: 'match', selections: (e) => [e.homeTeam, e.awayTeam].filter(Boolean).map(t => ({ name: t, baseOdds: 1.5 + Math.random() * 3 })) },
        { id: 'line', name: 'Line / Spread', category: 'match', selections: (e) => [{ name: `${e.homeTeam} -${(Math.random() * 20 + 1).toFixed(1)}`, baseOdds: 1.9 + Math.random() * 0.2 }, { name: `${e.awayTeam} +${(Math.random() * 20 + 1).toFixed(1)}`, baseOdds: 1.9 + Math.random() * 0.2 }] },
        { id: 'total', name: 'Total Points', category: 'match', selections: (e) => [{ name: `Over ${(Math.random() * 40 + 180).toFixed(1)}`, baseOdds: 1.9 + Math.random() * 0.2 }, { name: `Under ${(Math.random() * 40 + 180).toFixed(1)}`, baseOdds: 1.9 + Math.random() * 0.2 }] },
        { id: 'ml', name: 'Match Winner', category: 'match', selections: (e) => [e.homeTeam, e.awayTeam].filter(Boolean).map(t => ({ name: t, baseOdds: 1.5 + Math.random() * 3 })) },
        { id: 'fts', name: 'First Try Scorer', category: 'player', selections: (e) => Array(5).fill(0).map((_, i) => ({ name: `Player ${i+1}`, baseOdds: 5 + Math.random() * 15 })) },
        { id: 'ats', name: 'Anytime Try Scorer', category: 'player', selections: (e) => Array(8).fill(0).map((_, i) => ({ name: `Player ${i+1}`, baseOdds: 2 + Math.random() * 5 })) },
        { id: 'pp', name: 'Player Points', category: 'player', selections: (e) => [{ name: `Over ${(Math.random() * 20 + 15).toFixed(1)}`, baseOdds: 1.9 }, { name: `Under ${(Math.random() * 20 + 15).toFixed(1)}`, baseOdds: 1.9 }] },
        { id: 'exacta', name: 'Exacta', category: 'exotic', selections: (e) => Array(6).fill(0).map((_, i) => ({ name: `Combo ${i+1}`, baseOdds: 10 + Math.random() * 50 })) },
        { id: 'quinella', name: 'Quinella', category: 'exotic', selections: (e) => Array(4).fill(0).map((_, i) => ({ name: `Combo ${i+1}`, baseOdds: 8 + Math.random() * 30 })) },
        { id: 'trifecta', name: 'Trifecta', category: 'exotic', selections: (e) => Array(8).fill(0).map((_, i) => ({ name: `Combo ${i+1}`, baseOdds: 20 + Math.random() * 100 })) },
        { id: 'first4', name: 'First 4', category: 'exotic', selections: (e) => Array(10).fill(0).map((_, i) => ({ name: `Combo ${i+1}`, baseOdds: 50 + Math.random() * 200 })) },
        { id: 'prem', name: 'Premiership Winner', category: 'futures', selections: (e) => Array(8).fill(0).map((_, i) => ({ name: `Team ${i+1}`, baseOdds: 3 + Math.random() * 20 })) },
        { id: 'win', name: 'Win', category: 'racing', selections: (e) => Array(8).fill(0).map((_, i) => ({ name: `Runner ${i+1}`, baseOdds: 2 + Math.random() * 10 })) },
        { id: 'place', name: 'Place', category: 'racing', selections: (e) => Array(8).fill(0).map((_, i) => ({ name: `Runner ${i+1}`, baseOdds: 1.2 + Math.random() * 2 })) }
      ];

      this.markets = [];
      this.allEvents.forEach(event => {
        const applicableMarkets = marketTypes.filter(m => this.isMarketForSport(m.category, event.sport));
        
        applicableMarkets.forEach(mt => {
          const marketId = `mkt_${event.id}_${mt.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const selections = mt.selections(event).map((s, si) => ({
            id: `sel_${marketId}_${si}`,
            name: s.name,
            baseOdds: s.baseOdds,
            bookmakerOdds: Array.from(this.bookmakers.values()).map(bm => {
              const variance = 0.95 + Math.random() * 0.1;
              return {
                bookmaker: bm.id,
                bookmakerName: bm.name,
                odds: [{ selection: s.name, odds: Math.round(s.baseOdds * variance * 100) / 100, trend: Math.random() > 0.5 ? 'up' : 'down' }]
              };
            })
          }));
          
          // Calculate best odds and edge
          const bestOdds = selections.reduce((best, sel) => {
            const selBest = sel.bookmakerOdds.reduce((b, bm) => bm.odds[0].odds > b.odds ? bm.odds[0] : b, { odds: 0 });
            return selBest.odds > best ? selBest.odds : best;
          }, 0);
          
          const secondBest = selections.reduce((best, sel) => {
            const odds = sel.bookmakerOdds.map(bm => bm.odds[0].odds).sort((a, b) => b - a);
            return odds[1] > best ? odds[1] : best;
          }, 0);
          
          const edge = bestOdds && secondBest ? ((bestOdds - secondBest) / secondBest) * 100 : 0;
          const bestBookmaker = selections[0].bookmakerOdds.reduce((b, bm) => bm.odds[0].odds > b.odds ? bm : b, { odds: 0, bookmakerName: '' }).bookmakerName;
          
          this.markets.push({
            id: marketId,
            eventId: event.id,
            event: event.event,
            sport: event.sport,
            league: event.league,
            homeTeam: event.homeTeam,
            awayTeam: event.awayTeam,
            startTime: event.startTime,
            status: event.status,
            homeScore: event.homeScore,
            awayScore: event.awayScore,
            timeRemaining: event.timeRemaining,
            marketId: mt.id,
            marketName: mt.name,
            marketType: mt.category,
            selections,
            bestOdds,
            secondBestOdds: secondBest,
            edge,
            bestBookmaker,
            bestSelection: selections[0]?.name || '',
            bookmakerOdds: selections.flatMap(s => s.bookmakerOdds)
          });
        });
      });
    }

    isMarketForSport(category, sport) {
      const sportMarkets = {
        soccer: ['match', 'player', 'exotic', 'futures'],
        afl: ['match', 'player', 'exotic', 'futures'],
        'rugby-league': ['match', 'player', 'exotic', 'futures'],
        basketball: ['match', 'player', 'exotic', 'futures'],
        tennis: ['match', 'player', 'futures'],
        cricket: ['match', 'player', 'exotic', 'futures'],
        racing: ['racing', 'exotic', 'futures'],
        boxing: ['match', 'futures'],
        mma: ['match', 'futures'],
        'american-football': ['match', 'player', 'futures'],
        baseball: ['match', 'player', 'futures'],
        hockey: ['match', 'player', 'futures'],
        esports: ['match', 'futures'],
        darts: ['match', 'futures'],
        snooker: ['match', 'futures'],
        cycling: ['futures'],
        motorsport: ['futures']
      };
      return sportMarkets[sport]?.includes(category) || false;
    }

    calculateArbitrage() {
      this.arbitrageOpportunities = this.markets
        .filter(m => m.edge > 1)
        .sort((a, b) => b.edge - a.edge)
        .slice(0, 20)
        .map(m => ({
          eventId: m.eventId,
          event: m.event,
          market: m.marketName,
          bestOdds: m.bestOdds,
          bestBookmaker: m.bestBookmaker,
          edge: m.edge,
          startTime: m.startTime
        }));
    }

    getFilteredMarkets(filters = {}) {
      return this.markets.filter(m => {
        if (filters.sport && m.sport !== filters.sport) return false;
        if (filters.market && m.marketId !== filters.market) return false;
        if (filters.bookmaker && m.bestBookmaker !== filters.bookmaker) return false;
        if (filters.event && !m.event.toLowerCase().includes(filters.event.toLowerCase())) return false;
        if (filters.timeframe) {
          const hours = (new Date(m.startTime) - new Date()) / 3600000;
          if (filters.timeframe === 'now' && m.status !== 'live') return false;
          if (filters.timeframe === '1h' && hours > 1) return false;
          if (filters.timeframe === '24h' && hours > 24) return false;
          if (filters.timeframe === 'week' && hours > 168) return false;
        }
        return true;
      });
    }

    getArbitrageOpportunities(minEdge = 1) {
      return this.arbitrageOpportunities.filter(a => a.edge >= minEdge);
    }

    getAvailableSports() {
      const sports = [...new Set(this.allEvents.map(e => e.sport))].sort();
      return sports.map(s => ({ id: s, name: s.charAt(0).toUpperCase() + s.slice(1) }));
    }

    getAvailableMarkets() {
      const markets = [...new Set(this.markets.map(m => ({ id: m.marketId, name: m.marketName, category: m.marketType })))];
      return Array.from(new Map(markets.map(m => [m.id, m])).values());
    }

    getAvailableBookmakers() {
      return Array.from(this.bookmakers.values());
    }

    getPopularMarkets() { return this.markets.filter(m => ['h2h', 'ml'].includes(m.marketId)).slice(0, 20); }
    getMatchMarkets() { return this.markets.filter(m => m.marketType === 'match').slice(0, 30); }
    getPlayerPropMarkets() { return this.markets.filter(m => m.marketType === 'player').slice(0, 30); }
    getExoticMarkets() { return this.markets.filter(m => m.marketType === 'exotic').slice(0, 20); }
    getFuturesMarkets() { return this.markets.filter(m => m.marketType === 'futures').slice(0, 20); }
    getLiveMarkets() { return this.markets.filter(m => m.status === 'live').slice(0, 20); }
    getLiveEvents(sport = '') {
      return this.allEvents
        .filter(e => e.status === 'live' && (!sport || e.sport === sport))
        .map(e => ({ ...e, markets: this.markets.filter(m => m.eventId === e.id) }));
    }

    updateConnectionStatus(status) {
      this.connectionStatus = status;
      this.emit('connection:change', status);
    }
  }

  // ==========================================================================
  // SWARM ROUTER
  // ==========================================================================

  class SwarmRouter extends EventEmitter {
    constructor(oddsService) {
      super();
      this.oddsService = oddsService;
      this.agents = new Map();
      this.isRunning = false;
      this.strategy = 'balanced';
      this.minEdge = 2;
      this.maxStake = 5;
      this.confidence = 75;
      this.enabledBookmakers = new Set();
      this.performanceHistory = [];
      this.cycleCount = 0;
    }

    initialize() {
      const agentTypes = [
        { id: 'scanner', name: 'Market Scanner', type: 'scanner', color: '#3b82f6' },
        { id: 'analyzer', name: 'Odds Analyzer', type: 'analyzer', color: '#10b981' },
        { id: 'arbitrage', name: 'Arbitrage Hunter', type: 'arbitrage', color: '#f59e0b' },
        { id: 'value', name: 'Value Finder', type: 'value', color: '#8b5cf6' },
        { id: 'router', name: 'Route Optimizer', type: 'router', color: '#ec4899' },
        { id: 'monitor', name: 'Live Monitor', type: 'monitor', color: '#06b6d4' }
      ];

      agentTypes.forEach((at, i) => {
        for (let j = 0; j < 2; j++) {
          const id = `${at.id}_${j + 1}`;
          this.agents.set(id, {
            id, name: `${at.name} ${j + 1}`, type: at.type, color: at.color,
            status: 'idle', tasksCompleted: 0, successRate: 100, avgLatency: 0,
            lastActive: null, currentTask: null
          });
        }
      });

      this.enabledBookmakers = new Set(Array.from(this.oddsService.bookmakers.keys()));
    }

    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      this.runCycle();
      this.emit('swarm:update', this.getStatus());
    }

    stop() { this.isRunning = false; this.emit('swarm:update', this.getStatus()); }
    reset() { this.stop(); this.agents.forEach(a => { a.status = 'idle'; a.tasksCompleted = 0; a.successRate = 100; a.avgLatency = 0; }); this.performanceHistory = []; this.cycleCount = 0; this.emit('swarm:update', this.getStatus()); }
    setStrategy(s) { this.strategy = s; }
    setMinEdge(e) { this.minEdge = e; }
    setMaxStake(s) { this.maxStake = s; }
    setConfidence(c) { this.confidence = c; }
    setBookmakerEnabled(id, enabled) { enabled ? this.enabledBookmakers.add(id) : this.enabledBookmakers.delete(id); }

    async runCycle() {
      if (!this.isRunning) return;
      this.cycleCount++;
      const startTime = Date.now();

      // Simulate agent work
      const activeAgents = Array.from(this.agents.values()).filter(a => Math.random() > 0.3);
      activeAgents.forEach(agent => {
        agent.status = 'active';
        agent.currentTask = this.getRandomTask(agent.type);
        agent.lastActive = Date.now();
        
        // Simulate task completion
        setTimeout(() => {
          agent.status = 'idle';
          agent.tasksCompleted++;
          agent.successRate = Math.min(100, agent.successRate + (Math.random() > 0.7 ? 1 : 0));
          agent.avgLatency = Math.round(agent.avgLatency * 0.9 + Math.random() * 200 * 0.1);
          agent.currentTask = null;
        }, Math.random() * 2000 + 500);
      });

      // Check for opportunities
      const opps = this.oddsService.getArbitrageOpportunities(this.minEdge);
      if (opps.length > 0) {
        const opp = opps[Math.floor(Math.random() * opps.length)];
        this.emit('opportunity:found', opp);
      }

      // Record performance
      const cycleTime = Date.now() - startTime;
      this.performanceHistory.push({ timestamp: Date.now(), cycleTime, opportunitiesFound: opps.length, efficiency: Math.min(100, 50 + this.cycleCount * 2) });
      if (this.performanceHistory.length > 100) this.performanceHistory.shift();

      this.emit('swarm:update', this.getStatus());
      
      // Schedule next cycle
      setTimeout(() => this.runCycle(), 3000 + Math.random() * 2000);
    }

    getRandomTask(type) {
      const tasks = {
        scanner: ['Scanning bookmaker APIs', 'Checking odds feeds', 'Validating market data'],
        analyzer: ['Calculating implied probability', 'Detecting line movements', 'Assessing market efficiency'],
        arbitrage: ['Cross-referencing bookmakers', 'Calculating guaranteed profit', 'Verifying stake sizing'],
        value: ['Identifying mispriced odds', 'Computing expected value', 'Assessing risk factors'],
        router: ['Optimizing bet routing', 'Calculating optimal stakes', 'Minimizing slippage'],
        monitor: ['Tracking live odds', 'Detecting suspensions', 'Alerting on line moves']
      };
      return tasks[type]?.[Math.floor(Math.random() * (tasks[type]?.length || 1))] || 'Processing...';
    }

    getStatus() {
      const nodes = Array.from(this.agents.entries()).map(([id, a]) => ({ id, name: a.name, type: a.type, color: a.color, active: a.status === 'active', status: a.status }));
      const health = this.getHealth();
      const activity = this.getRecentActivity();
      return { nodes, health, activity, performance: this.performanceHistory.slice(-50) };
    }

    getHealth() {
      const active = Array.from(this.agents.values()).filter(a => a.status === 'active').length;
      const total = this.agents.size;
      const avgSuccess = Array.from(this.agents.values()).reduce((s, a) => s + a.successRate, 0) / total;
      return {
        status: this.isRunning ? (active > 0 ? 'healthy' : 'idle') : 'stopped',
        message: this.isRunning ? `${active}/${total} agents active • ${avgSuccess.toFixed(0)}% success rate` : 'Swarm stopped'
      };
    }

    getRecentActivity() {
      const actions = ['Scanned markets', 'Found arbitrage', 'Detected value bet', 'Optimized route', 'Monitored live odds'];
      const agents = Array.from(this.agents.values());
      return Array(10).fill(0).map((_, i) => ({
        timestamp: Date.now() - i * 30000,
        agent: agents[Math.floor(Math.random() * agents.length)]?.name || 'Agent',
        action: actions[Math.floor(Math.random() * actions.length)],
        result: Math.random() > 0.3 ? 'Success' : 'No opportunity'
      }));
    }

    getEfficiency() { return Math.min(100, Math.round(50 + this.cycleCount * 1.5)); }
    getNodes() { return Array.from(this.agents.entries()).map(([id, a]) => ({ id, name: a.name, type: a.type, color: a.color, status: a.status, tasksCompleted: a.tasksCompleted, successRate: a.successRate, avgLatency: a.avgLatency })); }

    renderVisualization() {
      const canvas = $('#swarm-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width = canvas.offsetWidth;
      const h = canvas.height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, w, h);
      
      // Draw connections
      const nodes = this.getNodes().filter(n => n.status !== 'idle');
      const centerX = w / 2, centerY = h / 2;
      
      nodes.forEach((node, i) => {
        const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2;
        const radius = Math.min(w, h) * 0.35;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        // Draw connection to center
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = node.color + '40';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw node
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fillStyle = node.status === 'active' ? node.color : '#374151';
        ctx.fill();
        ctx.strokeStyle = node.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Label
        ctx.fillStyle = '#f8fafc';
        ctx.font = '11px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(node.name.split(' ')[0], x, y + 35);
      });
      
      // Center hub
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('SWARM', centerX, centerY + 4);
    }
  }

  // ==========================================================================
  // CHART MANAGER
  // ==========================================================================

  class ChartManager {
    constructor() { this.charts = new Map(); this.chartType = 'line'; this.activeSeries = new Set(['best', 'avg']); this.filters = {}; }
    
    initialize() { this.renderAll(); }
    
    updateFilters(f) { this.filters = { ...this.filters, ...f }; this.renderAll(); }
    updateChartType(t) { this.chartType = t; this.renderOddsTrendChart(); }
    toggleSeries(s) { this.activeSeries.has(s) ? this.activeSeries.delete(s) : this.activeSeries.add(s); this.renderOddsTrendChart(); }
    
    updateData(d) {
      d.markets.forEach(m => {
        const k = m.sport + '-' + m.marketId;
        if (!this.data) this.data = { oddsHistory: new Map() };
        if (!this.data.oddsHistory.has(k)) this.data.oddsHistory.set(k, []);
        const h = this.data.oddsHistory.get(k);
        h.push({ ts: Date.now(), best: m.bestOdds, avg: m.secondBestOdds });
        if (h.length > 500) h.shift();
      });
      this.renderAll();
    }

    renderAll() {
      this.renderOddsTrendChart();
      this.renderMarketEfficiencyChart();
      this.renderBookmakerComparisonChart();
      this.renderProfitabilityChart();
      this.renderVolumeTrendsChart();
      this.renderKellyChart();
    }

    renderDashboardCharts() {
      // Render simplified versions for dashboard
    }

    // Chart rendering methods with proper error handling
    safeRender(id, fn) {
      const canvas = $(`#${id}`);
      if (!canvas) return;
      if (this.charts.has(id)) this.charts.get(id).destroy();
      try { this.charts.set(id, fn(canvas)); } catch (e) { console.error(`Chart ${id} error:`, e); }
    }

    renderOddsTrendChart() {
      this.safeRender('odds-trend-chart', (c) => {
        const d = this.generateOddsTrend();
        const ds = [];
        if (this.activeSeries.has('best')) ds.push({ label: 'Best Odds', data: d.best, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', fill: this.chartType === 'area', tension: 0.3 });
        if (this.activeSeries.has('avg')) ds.push({ label: 'Average Odds', data: d.avg, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: this.chartType === 'area', tension: 0.3, borderDash: [5, 5] });
        if (this.activeSeries.has('spread')) ds.push({ label: 'Spread', data: d.spread, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', fill: this.chartType === 'area', tension: 0.3, yAxisID: 'y1' });
        return new Chart(c, { type: this.chartType === 'candlestick' ? 'candlestick' : 'line', data: { labels: d.labels, datasets: ds }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'top' } }, scales: { x: { type: 'category', title: { display: true, text: 'Time', color: '#94a3b8' } }, y: { title: { display: true, text: 'Odds', color: '#94a3b8' }, min: 1 }, y1: { type: 'linear', display: false, position: 'right', min: 0 } } } });
      });
    }

    renderMarketEfficiencyChart() {
      this.safeRender('market-efficiency-chart', (c) => {
        const d = this.generateMarketEff();
        const colors = d.values.map(v => v < 2 ? '#10b981' : v < 5 ? '#f59e0b' : v < 10 ? '#f97316' : '#ef4444');
        return new Chart(c, { type: 'bar', data: { labels: d.markets, datasets: d.sports.map((sp, si) => ({ label: sp, data: d.values.filter((_, mi) => mi % d.markets.length === si).map(v => v || 0), backgroundColor: colors.filter((_, mi) => mi % d.markets.length === si), borderWidth: 1, borderRadius: 4 })) }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { x: { stacked: true, title: { display: true, text: 'Market Type', color: '#94a3b8' } }, y: { stacked: true, title: { display: true, text: 'Overround %', color: '#94a3b8' }, beginAtZero: true } } } });
      });
    }

    renderBookmakerComparisonChart() {
      this.safeRender('bookmaker-comparison-chart', (c) => {
        const d = this.generateBookmakerComp();
        return new Chart(c, { type: 'radar', data: { labels: d.bookmakers, datasets: d.metrics.map((m, i) => ({ label: m, data: d.values[i], borderColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'][i], backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'][i] + '33', borderWidth: 2, pointRadius: 4, pointHoverRadius: 6 })) }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { r: { min: 0, max: 100, ticks: { display: false } } } } });
      });
    }

    renderProfitabilityChart() {
      this.safeRender('profitability-chart', (c) => {
        const d = this.generateProfit();
        const roiColors = d.roi.map(v => v >= 0 ? 'rgba(16,185,129,0.6)' : 'rgba(239,68,68,0.6)');
        const roiBorders = d.roi.map(v => v >= 0 ? '#10b981' : '#ef4444');
        return new Chart(c, { type: 'bar', data: { labels: d.strategies, datasets: [{ label: 'ROI %', data: d.roi, backgroundColor: roiColors, borderColor: roiBorders, borderWidth: 1, borderRadius: 4 }, { label: 'Win Rate %', data: d.winRate, type: 'line', borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', yAxisID: 'y1', tension: 0.3, pointRadius: 4 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { y: { title: { display: true, text: 'ROI %', color: '#94a3b8' } }, y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Win Rate %', color: '#94a3b8' }, min: 0, max: 100, grid: { drawOnChartArea: false } } } } });
      });
    }

    renderVolumeTrendsChart() {
      this.safeRender('volume-trends-chart', (c) => {
        const d = this.generateVolumeTrends();
        return new Chart(c, { type: 'line', data: { labels: d.labels, datasets: [{ label: 'Total Volume', data: d.volume, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: true, tension: 0.3, yAxisID: 'y' }, { label: 'Liquidity', data: d.liquidity, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', fill: true, tension: 0.3, yAxisID: 'y1' }, { label: 'Active Markets', data: d.markets, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', fill: false, tension: 0.3, borderDash: [5, 5], yAxisID: 'y1' }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { x: { type: 'category', title: { display: true, text: 'Time', color: '#94a3b8' } }, y: { title: { display: true, text: 'Volume (AUD)', color: '#94a3b8' }, beginAtZero: true }, y1: { title: { display: true, text: 'Liquidity / Markets', color: '#94a3b8' }, beginAtZero: true, grid: { drawOnChartArea: false } } } } });
      });
    }

    renderKellyChart() {
      this.safeRender('kelly-chart', (c) => {
        const d = this.generateKelly();
        return new Chart(c, { type: 'scatter', data: { datasets: [{ label: 'Recommended Stakes', data: d.points, backgroundColor: ctx => { const k = ctx.raw.kelly; return k > 3 ? '#10b981' : k > 1 ? '#f59e0b' : '#ef4444'; }, borderColor: '#1e293b', borderWidth: 1, pointRadius: ctx => Math.max(4, Math.min(20, ctx.raw.kelly * 3)), pointHoverRadius: ctx => Math.max(8, Math.min(30, ctx.raw.kelly * 4)) }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ['Event: ' + ctx.raw.event, 'Selection: ' + ctx.raw.selection, 'Odds: ' + ctx.raw.odds, 'Edge: ' + ctx.raw.edge + '%', 'Kelly: ' + ctx.raw.kelly + '%'] } } }, scales: { x: { type: 'linear', position: 'bottom', title: { display: true, text: 'Edge %', color: '#94a3b8' }, min: 0 }, y: { title: { display: true, text: 'Odds', color: '#94a3b8' }, min: 1 } } } });
      });
    }

    updateSwarmPerformance(perf) {
      const canvas = $('#routing-performance-chart');
      if (!canvas) return;
      if (!this.charts.has('swarm-perf')) {
        this.charts.set('swarm-perf', new Chart(canvas, { type: 'line', data: { labels: [], datasets: [{ label: 'Cycle Time', borderColor: '#3b82f6', data: [], yAxisID: 'y', tension: 0.3 }, { label: 'Opportunities', borderColor: '#10b981', data: [], yAxisID: 'y1', tension: 0.3 }, { label: 'Efficiency', borderColor: '#f59e0b', data: [], yAxisID: 'y1', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { x: { type: 'category', title: { display: true, text: 'Time', color: '#94a3b8' } }, y: { title: { display: true, text: 'Cycle Time (ms)', color: '#94a3b8' }, beginAtZero: true }, y1: { title: { display: true, text: 'Count / %', color: '#94a3b8' }, beginAtZero: true, max: 100, grid: { drawOnChartArea: false } } } } }));
      }
      const ch = this.charts.get('swarm-perf');
      const l = perf[perf.length - 1];
      if (l) {
        const t = new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        ch.data.labels.push(t);
        ch.data.datasets[0].data.push(l.cycleTime);
        ch.data.datasets[1].data.push(l.opportunitiesFound);
        ch.data.datasets[2].data.push(l.efficiency);
        if (ch.data.labels.length > 50) { ch.data.labels.shift(); ch.data.datasets.forEach(d => d.data.shift()); }
        ch.update('none');
      }
    }

    // Data generators
    generateOddsTrend() { const l = []; const n = Date.now(); for (let i = 6; i >= 0; i--) { const d = new Date(n - i * 3600000); l.push(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); } const b = 2.1 + Math.random() * 0.5; return { labels: l, best: l.map(() => b + (Math.random() - 0.5) * 0.3), avg: l.map((_, i) => b + (Math.random() - 0.5) * 0.3 - 0.05), spread: l.map((_, i) => (Math.random() - 0.5) * 0.5 * 100) }; }
    generateMarketEff() { const markets = ['Head to Head', 'Line', 'Total', 'First Try', 'Anytime', 'Player Points', 'Exacta', 'Quinella', 'Trifecta', 'First 4', 'Premiership', 'Win', 'Place']; const sports = ['soccer', 'afl', 'rugby', 'basketball', 'tennis']; return { markets, sports, values: markets.map(() => Math.random() * 15) }; }
    generateBookmakerComp() { return { bookmakers: ['TAB', 'Sportsbet', 'bet365', 'Ladbrokes', 'Neds', 'PointsBet', 'Palmerbet', 'Unibet'], metrics: ['Odds Quality', 'Market Depth', 'Speed', 'Reliability', 'Limits', 'Promos'], values: Array(6).fill(0).map(() => Array(8).fill(0).map(() => Math.random() * 100)) }; }
    generateProfit() { const strategies = ['Arbitrage', 'Value Betting', 'Matched Betting', 'Kelly Sizing', 'Matched Betting']; return { strategies, roi: strategies.map(() => (Math.random() - 0.3) * 20), winRate: strategies.map(() => 50 + Math.random() * 40) }; }
    generateVolumeTrends() { const l = []; const n = Date.now(); for (let i = 6; i >= 0; i--) { const d = new Date(n - i * 3600000); l.push(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); } return { labels: l, volume: l.map(() => Math.random() * 500000 + 100000), liquidity: l.map(() => Math.random() * 100000 + 20000), markets: l.map(() => Math.floor(Math.random() * 200) + 100) }; }
    generateKelly() { const points = []; for (let i = 0; i < 30; i++) { const edge = Math.random() * 10; const odds = 1.5 + Math.random() * 3; const kelly = ((odds - 1) * edge / 100) / (odds - 1) * 100; points.push({ x: edge, y: odds, kelly: Math.max(0, kelly), edge: edge.toFixed(1), odds: odds.toFixed(2), event: 'Event ' + (i + 1), selection: 'Selection ' + (i + 1) }); } return { points }; }
  }

  // ==========================================================================
  // UI COMPONENTS
  // ==========================================================================

  class UIComponents {
    constructor() { this.betSlip = []; this.oddsFormat = 'decimal'; }
    
    updateOddsFormat(f) { this.oddsFormat = f; $$('[data-odds]').forEach(el => { const o = parseFloat(el.dataset.odds); if (!isNaN(o)) el.textContent = formatOdds(o, f); }); }
    formatOdds(o) { return formatOdds(o, this.oddsFormat); }
    
    openBetSlip() { const m = $('#bet-slip-modal'); if (m) { m.hidden = false; document.body.style.overflow = 'hidden'; this.renderBetSlip(); } }
    closeBetSlip() { const m = $('#bet-slip-modal'); if (m) { m.hidden = true; document.body.style.overflow = ''; } }
    openEventDetail(mkt) { const m = $('#event-detail-modal'), b = $('#event-detail-body'), t = $('#event-detail-title'); if (!m || !b) return; t.textContent = mkt.event; b.innerHTML = this.renderEventDetail(mkt); m.hidden = false; document.body.style.overflow = 'hidden'; }
    closeEventDetail() { const m = $('#event-detail-modal'); if (m) { m.hidden = true; document.body.style.overflow = ''; } }
    openSettings() { const m = $('#settings-modal'); if (m) { m.hidden = false; document.body.style.overflow = 'hidden'; } }
    closeSettings() { const m = $('#settings-modal'); if (m) { m.hidden = true; document.body.style.overflow = ''; } }
    
    updateBetSlip(bs) { this.betSlip = bs; if (!$('#bet-slip-modal')?.hidden) this.renderBetSlip(); this.updateBetSlipBadge(); }
    updateBetSlipBadge() { const b = $('.bet-slip-badge'); if (b) { b.textContent = this.betSlip.length; b.style.display = this.betSlip.length > 0 ? 'flex' : 'none'; } }
    
    renderBetSlip() {
      const b = $('#bet-slip-body'), pb = $('#place-bet');
      const ts = this.betSlip.reduce((s, b) => s + (b.stake || 0), 0);
      const hs = this.betSlip.some(b => b.stake > 0);
      
      if (this.betSlip.length === 0) {
        b.innerHTML = `<div class="bet-slip-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><h3>Bet slip is empty</h3><p>Add selections from any market</p></div>`;
        pb.disabled = true; return;
      }
      
      b.innerHTML = this.betSlip.map((bet, i) => `
        <div class="bet-slip-item" data-index="${i}">
          <div class="bet-slip-item-info">
            <div class="bet-slip-item-event">${bet.event}</div>
            <div class="bet-slip-item-selection">${bet.market} • ${bet.selection}</div>
          </div>
          <div class="bet-slip-item-odds" data-odds="${bet.odds}">${this.formatOdds(bet.odds)}</div>
          <button class="bet-slip-item-remove" data-index="${i}" aria-label="Remove"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>
      `).join('') + `
        <div class="bet-slip-summary">
          <div class="bet-slip-row"><label>Total Stake</label><input type="number" class="bet-slip-stake-input" placeholder="Enter total stake" step="0.5" min="0.5" value="${ts || ''}" data-total="true"></div>
          ${this.betSlip.map((bet, i) => `<div class="bet-slip-row"><label>${bet.selection}</label><input type="number" class="bet-slip-stake-input" placeholder="Stake" step="0.5" min="0.5" value="${bet.stake || ''}" data-index="${i}"></div>`).join('')}
          <div class="bet-slip-row total"><span>Total Stake</span><span>${formatCurrency(ts)}</span></div>
          <div class="bet-slip-row total"><span>Potential Return</span><span>${formatCurrency(this.betSlip.reduce((s, b) => s + (b.stake * b.odds), 0))}</span></div>
        </div>
      `;
      
      $$('.bet-slip-item-remove').forEach(btn => btn.addEventListener('click', () => this.removeFromBetSlip(parseInt(btn.dataset.index))));
      $$('.bet-slip-stake-input').forEach(inp => inp.addEventListener('input', () => this.updateStake(inp)));
      pb.disabled = !hs;
    }
    
    removeFromBetSlip(i) { this.betSlip.splice(i, 1); this.renderBetSlip(); this.updateBetSlipBadge(); }
    updateStake(inp) { const i = parseInt(inp.dataset.index), s = parseFloat(inp.value) || 0; if (inp.dataset.total) { const p = s / this.betSlip.length; this.betSlip.forEach(b => b.stake = Math.round(p * 100) / 100); } else if (i >= 0 && i < this.betSlip.length) { this.betSlip[i].stake = s; } this.renderBetSlip(); }
    
    showToast(title, msg, type = 'info', dur = 5000) {
      const c = $('#toast-container'); if (!c) return;
      const t = document.createElement('div'); t.className = 'toast ' + type;
      t.innerHTML = `<div class="toast-icon">${this.getToastIcon(type)}</div><div class="toast-content"><div class="toast-title">${title}</div><div class="toast-message">${msg}</div></div><button class="toast-close" aria-label="Dismiss"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>`;
      t.querySelector('.toast-close').addEventListener('click', () => t.remove());
      c.appendChild(t);
      setTimeout(() => { t.style.animation = 'slideInRight 0.3s reverse'; setTimeout(() => t.remove(), 300); }, dur);
    }
    
    getToastIcon(t) { const i = { success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>', error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>', warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>' }; return i[t] || i.info; }
    
    renderEventDetail(mkt) {
      return mkt.markets.map(m => {
        const sportColor = getSportColor(m.sport);
        return `<section class="event-market-section">
          <header class="event-market-header"><span class="market-type-badge" style="background:${sportColor}20;color:${sportColor}">${m.marketName}</span><span class="market-sport">${m.sport}</span></header>
          <table class="event-odds-table"><thead><tr><th>Selection</th><th>Best Odds</th><th>Bookmaker</th><th>All Bookmakers</th></tr></thead><tbody>${m.selections.map(sel => {
            const bookieOdds = m.bookmakerOdds.map(bm => { const o = bm.odds.find(x => x.selection === sel.name); return o ? { bookmaker: bm.bookmaker, bookmakerName: bm.bookmakerName, odds: o.odds, trend: o.trend } : null; }).filter(Boolean).sort((a, b) => b.odds - a.odds);
            const best = bookieOdds[0];
            return `<tr><td><span class="selection-name">${sel.name}</span></td><td><span class="odds-best">${formatOdds(best?.odds)}</span></td><td><span class="bookmaker-badge">${best?.bookmakerName || '-'}</span></td><td class="all-odds">${bookieOdds.map(bo => `<span class="bookie-odds ${bo.trend}">${formatOdds(bo.odds)} <small>${bo.bookmakerName}</small></span>`).join('')}</td></tr>`;
          }).join('')}</tbody></table></section>`;
      }).join('');
    }
    
    renderMarketCards(m) {
      if (m.length === 0) return '<div class="empty-state"><h3>No markets available</h3></div>';
      return m.map(x => `<article class="market-card" data-market="${x.id}"><div class="market-card-header"><div class="market-sport"><div class="market-sport-icon" style="background:${getSportColor(x.sport)}">${getSportIcon(x.sport)}</div><span class="market-sport-name">${x.sport}</span></div><span class="market-type">${x.marketType}</span></div><div class="market-card-body"><div class="market-event">${x.event}</div><div class="market-selections">${x.selections.slice(0, 4).map(s => `<div class="selection"><span class="selection-name">${s.name}</span><span class="selection-odds">${this.formatOdds(s.baseOdds)}</span></div>`).join('')}${x.selections.length > 4 ? '<span class="selection">+' + (x.selections.length - 4) + ' more</span>' : ''}</div></div><div class="market-card-footer"><span class="market-bookmaker">Best: ${x.bestBookmaker}</span><span class="market-edge">${x.edge > 0 ? '+' : ''}${x.edge.toFixed(2)}% edge</span></div></article>`).join('');
    }
  }

  // ==========================================================================
  // MAIN APP
  // ==========================================================================

  class App extends EventEmitter {
    constructor({ oddsService, swarmRouter, chartManager, ui }) {
      super();
      this.oddsService = oddsService; this.swarmRouter = swarmRouter; this.chartManager = chartManager; this.ui = ui;
      this.currentView = 'dashboard'; this.oddsFormat = 'decimal';
      this.filters = { sport: '', market: '', bookmaker: '', timeframe: '1h', event: '' };
      this.pagination = { page: 1, perPage: 50, total: 0 };
      this.betSlip = []; this.autoRefresh = true; this.refreshInterval = null;
      this.selectedSport = null; this.selectedGame = null; this.selectedTeam = null; this.selectedMarketType = '';
    }

    async init() {
      this.setupEventListeners(); this.loadPreferences();
      await this.initializeServices();
      this.renderInitialView(); this.startAutoRefresh();
      this.showToast('Welcome to OnlyBets', 'Real-time odds aggregation active', 'success');
    }

    setupEventListeners() {
      // Hash navigation
      window.addEventListener('hashchange', () => { const hash = window.location.hash.slice(1); if (hash && hash !== this.currentView) this.handleViewChange(hash); });
      const initialHash = window.location.hash.slice(1); if (initialHash) this.handleViewChange(initialHash);
      
      // Navigation
      $$('[data-view]').forEach(l => l.addEventListener('click', e => { e.preventDefault(); const v = e.currentTarget.dataset.view; window.location.hash = v; this.handleViewChange(v); }));
      $$('.format-btn').forEach(b => b.addEventListener('click', e => this.handleFormatChange(e.currentTarget.dataset.format)));
      
      // Header actions
      $('#refresh-btn')?.addEventListener('click', () => this.handleRefresh());
      $('#bet-slip-trigger')?.addEventListener('click', () => this.ui.openBetSlip());
      $('#close-bet-slip')?.addEventListener('click', () => this.ui.closeBetSlip());
      $('#clear-bet-slip')?.addEventListener('click', () => this.clearBetSlip());
      $('#place-bet')?.addEventListener('click', () => this.placeBet());
      $('#bet-slip-modal')?.addEventListener('click', e => { if (e.target === e.currentTarget) this.ui.closeBetSlip(); });
      $('#close-event-detail')?.addEventListener('click', () => this.ui.closeEventDetail());
      $('#event-detail-modal')?.addEventListener('click', e => { if (e.target === e.currentTarget) this.ui.closeEventDetail(); });
      $('#add-all-best-to-slip')?.addEventListener('click', () => this.addAllBestToSlip());
      $('#close-settings')?.addEventListener('click', () => this.ui.closeSettings());
      $('#save-settings')?.addEventListener('click', () => this.saveSettings());
      $('#settings-trigger')?.addEventListener('click', () => this.ui.openSettings());
      
      // Filters
      $('#sport-filter')?.addEventListener('change', e => this.handleFilterChange('sport', e.target.value));
      $('#market-filter')?.addEventListener('change', e => this.handleFilterChange('market', e.target.value));
      $('#bookmaker-filter')?.addEventListener('change', e => this.handleFilterChange('bookmaker', e.target.value));
      $('#time-filter')?.addEventListener('change', e => this.handleFilterChange('timeframe', e.target.value));
      $('#event-search')?.addEventListener('input', debounce(e => this.handleFilterChange('event', e.target.value), 300));
      $('#chart-sport')?.addEventListener('change', e => this.chartManager.updateFilters({ sport: e.target.value }));
      $('#chart-timeframe')?.addEventListener('change', e => this.chartManager.updateFilters({ timeframe: e.target.value }));
      $('#chart-type')?.addEventListener('change', e => this.chartManager.updateChartType(e.target.value));
      $$('.chart-control-btn').forEach(b => b.addEventListener('click', e => { const s = e.currentTarget.dataset.series; this.chartManager.toggleSeries(s); this.updateChartControls(s); }));
      
      // Market tabs
      $$('.market-tab').forEach(t => t.addEventListener('click', e => this.switchMarketTab(e.currentTarget.dataset.tab)));
      
      // Live filters
      $('#live-sport')?.addEventListener('change', e => this.filterLiveEvents(e.target.value));
      $('#live-market')?.addEventListener('change', e => this.filterLiveEvents(e.target.value));
      
      // Swarm controls
      $('#start-swarm')?.addEventListener('click', () => this.swarmRouter.start());
      $('#stop-swarm')?.addEventListener('click', () => this.swarmRouter.stop());
      $('#reset-swarm')?.addEventListener('click', () => this.swarmRouter.reset());
      $$('input[name="strategy"]').forEach(i => i.addEventListener('change', e => this.swarmRouter.setStrategy(e.target.value)));
      $('#min-edge')?.addEventListener('input', e => { $('#min-edge-value').textContent = parseFloat(e.target.value).toFixed(1) + '%'; this.swarmRouter.setMinEdge(parseFloat(e.target.value)); });
      $('#max-stake')?.addEventListener('input', e => { $('#max-stake-value').textContent = e.target.value + '%'; this.swarmRouter.setMaxStake(parseInt(e.target.value)); });
      $('#confidence')?.addEventListener('input', e => { $('#confidence-value').textContent = e.target.value + '%'; this.swarmRouter.setConfidence(parseInt(e.target.value)); });
      
      // Odds view 3-panel
      $('#game-search')?.addEventListener('input', debounce(e => this.filterSportsTree(e.target.value), 300));
      $('#collapse-all-sports')?.addEventListener('click', () => this.collapseAllSports());
      $('#market-type-filter')?.addEventListener('change', e => this.filterMarketsByType(e.target.value));
      $('#add-team-best-to-slip')?.addEventListener('click', () => this.addSelectedTeamBestToSlip());
      
      // Export
      $('#export-odds')?.addEventListener('click', () => this.exportOdds());
      $('#export-arb-btn')?.addEventListener('click', () => this.exportArbitrage());
      $('#refresh-odds-btn')?.addEventListener('click', () => this.handleRefresh());
      $('#start-swarm-btn')?.addEventListener('click', () => this.swarmRouter.start());
      $('#stop-swarm-btn')?.addEventListener('click', () => this.swarmRouter.stop());
      
      // Settings
      $('#dark-mode-toggle')?.addEventListener('change', e => this.toggleDarkMode(e.target.checked));
      $('#compact-mode-toggle')?.addEventListener('change', e => this.toggleCompactMode(e.target.checked));
      $('#auto-refresh-interval')?.addEventListener('change', e => this.setAutoRefreshInterval(parseInt(e.target.value)));
      $('#settings-odds-format')?.addEventListener('change', e => this.handleFormatChange(e.target.value));
      $('#clear-cache-btn')?.addEventListener('click', () => this.clearCache());
      $('#export-data-btn')?.addEventListener('click', () => this.exportData());
      $('#reset-all-btn')?.addEventListener('click', () => this.resetAllSettings());
      
      // Global
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { this.ui.closeBetSlip(); this.ui.closeEventDetail(); this.ui.closeSettings(); } if (e.key === 'r' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.handleRefresh(); } if (e.key === 'b' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.ui.openBetSlip(); } if (e.key === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.ui.openSettings(); } });
      
      // Service events
      this.oddsService.on('odds:updated', d => this.onOddsUpdated(d));
      this.oddsService.on('connection:change', s => this.updateConnectionStatus(s));
      this.swarmRouter.on('swarm:update', d => this.onSwarmUpdate(d));
      this.swarmRouter.on('opportunity:found', o => this.onOpportunityFound(o));
      
      // Mobile nav
      $('#nav-toggle')?.addEventListener('click', () => this.toggleMobileNav());
      $('#mobile-nav-overlay')?.addEventListener('click', () => this.closeMobileNav());
    }

    async initializeServices() {
      const BOOKMAKERS = [
        { id: 'tab', name: 'TAB', color: '#0066cc', logo: '🏛️' },
        { id: 'sportsbet', name: 'Sportsbet', color: '#ff6600', logo: '🏇' },
        { id: 'bet365', name: 'bet365', color: '#0073c5', logo: '🎰' },
        { id: 'ladbrokes', name: 'Ladbrokes', color: '#c41e3a', logo: '🏇' },
        { id: 'neds', name: 'Neds', color: '#00b8d9', logo: '🎯' },
        { id: 'pointsbet', name: 'PointsBet', color: '#0055aa', logo: '📊' },
        { id: 'palmerbet', name: 'Palmerbet', color: '#ff3300', logo: '🏇' },
        { id: 'unibet', name: 'Unibet', color: '#00a8e8', logo: '🎰' }
      ];
      await this.oddsService.initialize(BOOKMAKERS);
      this.swarmRouter.initialize();
      this.chartManager.initialize();
      this.populateFilters();
      await this.oddsService.fetchAllOdds();
    }

    populateFilters() {
      const sports = this.oddsService.getAvailableSports();
      const sportOptions = sports.map(x => `<option value="${x.id}">${x.name}</option>`).join('');
      [$('#sport-filter'), $('#live-sport'), $('#chart-sport')].forEach(sel => { if (sel) sel.innerHTML = '<option value="">All Sports</option>' + sportOptions; });
      
      const markets = this.oddsService.getAvailableMarkets();
      const marketOptions = markets.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
      if ($('#market-filter')) $('#market-filter').innerHTML = '<option value="">All Markets</option>' + marketOptions;
      if ($('#live-market')) $('#live-market').innerHTML = '<option value="">All Markets</option>' + marketOptions;
      
      const bookmakers = this.oddsService.getAvailableBookmakers();
      const bookieOptions = bookmakers.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
      if ($('#bookmaker-filter')) $('#bookmaker-filter').innerHTML = '<option value="">All Bookmakers</option>' + bookieOptions;
      
      this.populateBookmakerToggles(bookmakers);
    }

    populateBookmakerToggles(bookmakers) {
      const c = $('#bookmaker-toggles'); if (!c) return;
      c.innerHTML = bookmakers.map(bm => `<label class="bookmaker-toggle active" data-bookmaker="${bm.id}"><input type="checkbox" checked value="${bm.id}"><span>${bm.name}</span></label>`).join('');
      $$('.bookmaker-toggle', c).forEach(t => {
        t.addEventListener('click', e => { if (e.target.type === 'checkbox') return; const i = t.querySelector('input'); i.checked = !i.checked; t.classList.toggle('active', i.checked); this.swarmRouter.setBookmakerEnabled(t.dataset.bookmaker, i.checked); });
        t.querySelector('input').addEventListener('change', e => { t.classList.toggle('active', e.target.checked); this.swarmRouter.setBookmakerEnabled(t.dataset.bookmaker, e.target.checked); });
      });
    }

    renderInitialView() { this.showView(this.currentView); this.updateActiveNav(); this.ui.updateOddsFormat(this.oddsFormat); }
    showView(v) { $$('.view').forEach(x => x.classList.remove('active')); const view = $(`#${v}`); if (view) view.classList.add('active'); this.currentView = v; this.updateActiveNav(); switch (v) { case 'dashboard': this.renderDashboard(); break; case 'odds': this.renderOddsView(); break; case 'swarm': this.renderSwarmView(); break; case 'charts': this.chartManager.renderAll(); break; case 'markets': this.renderMarkets(); break; case 'live': this.renderLiveEvents(); break; } }
    updateActiveNav() { $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.view === this.currentView)); }
    handleViewChange(v) { if (v !== this.currentView) { this.showView(v); this.savePreferences(); } }
    handleFormatChange(f) { this.oddsFormat = f; $$('.format-btn').forEach(b => { b.classList.toggle('active', b.dataset.format === f); b.setAttribute('aria-pressed', b.dataset.format === f); }); this.ui.updateOddsFormat(f); this.savePreferences(); if (this.currentView === 'odds') this.renderOddsView(); if (this.currentView === 'dashboard') this.renderDashboard(); if (this.currentView === 'markets') this.renderMarkets(); if (this.currentView === 'live') this.renderLiveEvents(); }
    handleFilterChange(f, v) { this.filters[f] = v; this.pagination.page = 1; if (this.currentView === 'odds') this.renderOddsView(); if (this.currentView === 'charts') this.chartManager.updateFilters({ [f]: v }); if (this.currentView === 'live') this.filterLiveEvents(v); this.savePreferences(); }
    async handleRefresh() { const b = $('#refresh-btn'); b?.classList.add('loading'); b?.setAttribute('disabled', 'true'); try { await this.oddsService.fetchAllOdds(); this.showToast('Refreshed', 'Odds updated successfully', 'success'); } catch (e) { this.showToast('Error', 'Failed to refresh odds', 'error'); } finally { b?.classList.remove('loading'); b?.removeAttribute('disabled'); } }
    handleAutoRefreshToggle() { this.autoRefresh = !this.autoRefresh; const b = $('#auto-refresh-toggle'), s = b?.querySelector('span'); if (this.autoRefresh) { b?.classList.remove('btn-secondary'); b?.classList.add('btn-primary'); if (s) s.textContent = 'Auto Refresh: ON'; this.startAutoRefresh(); } else { b?.classList.remove('btn-primary'); b?.classList.add('btn-secondary'); if (s) s.textContent = 'Auto Refresh: OFF'; this.stopAutoRefresh(); } }
    startAutoRefresh() { if (this.refreshInterval) return; this.refreshInterval = setInterval(() => { if (this.autoRefresh && !document.hidden) this.oddsService.fetchAllOdds().catch(console.error); }, 30000); }
    stopAutoRefresh() { if (this.refreshInterval) { clearInterval(this.refreshInterval); this.refreshInterval = null; } }
    onOddsUpdated(d) { this.updateMetrics(d); this.updateLastUpdateTime(); if (this.currentView === 'dashboard') this.renderDashboard(); else if (this.currentView === 'odds') this.updateOddsViewData(d); else if (this.currentView === 'markets') this.updateMarketsViewData(d); else if (this.currentView === 'live') this.updateLiveViewData(d); else if (this.currentView === 'charts') this.chartManager.updateData(d); }
    updateMetrics(d) { const m = d.markets || [], e = d.events || [], le = e.filter(x => x.status === 'live'); $('#total-markets').textContent = m.length.toLocaleString(); $('#live-events').textContent = le.length; $('#best-odds-count').textContent = m.filter(x => x.bestOdds && x.edge > 1).length; $('#swarm-efficiency').textContent = this.swarmRouter.getEfficiency() + '%'; }
    updateLastUpdateTime() { const e = $('#last-update'); if (e) e.textContent = 'Just now'; }
    updateConnectionStatus(s) { const i = $('.status-indicator'), t = $('.status-text'); if (i && t) { i.className = 'status-indicator ' + s; t.textContent = s.charAt(0).toUpperCase() + s.slice(1); } }
    onSwarmUpdate(d) { this.renderSwarmNodes(d.nodes, 'swarm-nodes-detail'); this.updateSwarmHealth(d.health); this.renderActivityLog(d.activity); this.chartManager.updateSwarmPerformance(d.performance); }
    onOpportunityFound(o) { this.showToast('Arbitrage Opportunity', o.event + ' - ' + o.edge.toFixed(2) + '% edge', 'success', 10000); this.addToBetSlip(o); }
    showToast(t, m, ty = 'info', d = 5000) { this.ui.showToast(t, m, ty, d); }

    // ==========================================================================
    // RENDER METHODS
    // ==========================================================================

    renderDashboard() { this.renderArbitrageTable(); this.renderSwarmStatus(); this.chartManager.renderDashboardCharts(); }
    
    renderArbitrageTable() {
      const t = $('#arbitrage-body'); if (!t) return;
      const o = this.oddsService.getArbitrageOpportunities(1);
      $('#arb-count').textContent = o.length + ' opportunities';
      if (o.length === 0) { t.innerHTML = '<tr><td colspan="6" class="empty-state" style="padding:2rem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><h3>No arbitrage opportunities</h3><p>Minimum edge threshold: 1%</p></td></tr>'; return; }
      t.innerHTML = o.slice(0, 10).map(x => `<tr class="arb-row" data-event="${x.eventId}"><td><div class="event-info"><span class="event-name">${x.event}</span><span class="event-time">${this.formatTime(x.startTime)}</span></div></td><td><span class="market-badge">${x.market}</span></td><td class="numeric">${this.formatOdds(x.bestOdds)}</td><td><span class="bookmaker-badge">${x.bestBookmaker}</span></td><td class="numeric edge-value">${x.edge.toFixed(2)}%</td><td><button class="btn-icon" data-action="add-to-slip" data-event="${x.eventId}" aria-label="Add to bet slip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></td></tr>`).join('');
      $$('[data-action="add-to-slip"]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const oo = o.find(x => x.eventId === b.dataset.event); if (oo) this.addToBetSlip(oo); }));
    }

    renderSwarmStatus() { const h = this.swarmRouter.getHealth(); this.updateSwarmHealth(h); this.renderSwarmNodes(this.swarmRouter.getNodes(), 'swarm-nodes'); }
    updateSwarmHealth(h) { const d = $('#swarm-status-indicator'), t = $('#swarm-health-text'); if (d && t) { d.className = 'status-indicator ' + h.status; t.textContent = h.message; } }
    renderSwarmNodes(n, containerId = 'swarm-nodes') { const c = $('#' + containerId); if (!c) return; c.innerHTML = n.map(n => { const a = this.swarmRouter.agents.get(n.id); return `<div class="swarm-node ${a && a.status !== 'idle' ? 'active' : ''}" data-node="${n.id}"><div class="swarm-node-header"><span class="swarm-node-name">${n.name}</span><span class="swarm-node-status ${a ? a.status : 'idle'}"></span></div><div class="swarm-node-stats"><span>Tasks: ${a ? a.tasksCompleted : 0}</span><span>Success: ${a ? a.successRate : 100}%</span><span>Latency: ${a ? a.avgLatency : 0}ms</span></div></div>`; }).join(''); }

    renderActivityLog(a) { const c = $('#activity-log'); if (!c) return; c.innerHTML = a.slice(-50).reverse().map(e => `<div class="activity-entry"><span class="activity-time">${this.formatTime(e.timestamp)}</span><span class="activity-agent">[${e.agent}]</span><span class="activity-action">${e.action}</span><span class="activity-result">${e.result}</span></div>`).join(''); }

    renderSwarmView() { this.renderSwarmStatus(); this.swarmRouter.renderVisualization(); }

    // ==========================================================================
    // ODDS VIEW - 3 PANEL
    // ==========================================================================

    renderOddsView() {
      this.selectedSport = null; this.selectedGame = null; this.selectedTeam = null; this.selectedMarketType = '';
      this.buildSportsTree();
      const layout = $('.odds-layout'); if (layout) layout.style.gridTemplateColumns = '320px 1fr';
      this.showSelectionsPanel(false); this.showMarketsPanel();
      this.autoSelectFirstGame();
    }

    autoSelectFirstGame() {
      setTimeout(() => {
        const firstGameBtn = $('.game-item:not([style*="none"])');
        if (firstGameBtn) {
          const gameId = firstGameBtn.dataset.gameId;
          const sport = firstGameBtn.dataset.sport;
          this.selectGame(gameId, sport);
          setTimeout(() => {
            const firstSelectionBtn = $('.selection-item');
            if (firstSelectionBtn) {
              this.selectTeam(firstSelectionBtn.dataset.selection, this.oddsService.getFilteredMarkets({}).filter(m => m.id === gameId));
            }
          }, 0);
        }
      }, 50);
    }

    buildSportsTree() {
      const container = $('#sports-tree'); if (!container) return;
      const markets = this.oddsService.getFilteredMarkets({});
      const bySport = {};
      markets.forEach(m => {
        if (!bySport[m.sport]) bySport[m.sport] = {};
        if (!bySport[m.sport][m.event]) bySport[m.sport][m.event] = { id: m.id, event: m.event, sport: m.sport, startTime: m.startTime, homeTeam: m.homeTeam, awayTeam: m.awayTeam, status: m.status, markets: [] };
        bySport[m.sport][m.event].markets.push(m);
      });

      let html = '';
      Object.keys(bySport).sort().forEach(sport => {
        const games = Object.values(bySport[sport]);
        const sportColor = getSportColor(sport);
        const gameCount = games.length;
        html += `<details class="sport-group" data-sport="${sport}" open>
          <summary class="sport-summary">
            <span class="sport-indicator" style="background:${sportColor}"></span>
            <span class="sport-name">${sport.charAt(0).toUpperCase() + sport.slice(1)}</span>
            <span class="sport-count">${gameCount}</span>
            <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </summary>
          <div class="games-list">`;
        games.sort((a, b) => new Date(a.startTime) - new Date(b.startTime)).forEach(game => {
          const timeStr = this.formatTime(game.startTime);
          const isLive = game.status === 'live';
          html += `<button class="game-item ${isLive ? 'live' : ''}" data-game-id="${game.id}" data-sport="${sport}">
            <span class="game-teams">${game.homeTeam} vs ${game.awayTeam}</span>
            <span class="game-time">${timeStr}</span>
            ${isLive ? '<span class="live-badge">LIVE</span>' : ''}
          </button>`;
        });
        html += '</div></details>';
      });
      container.innerHTML = html || '<div class="empty-state">No games available</div>';
      $$('.game-item', container).forEach(btn => { btn.addEventListener('click', (e) => { e.stopPropagation(); this.selectGame(btn.dataset.gameId, btn.dataset.sport); }); });
    }

    filterSportsTree(query) {
      const container = $('#sports-tree'); if (!container) return;
      const items = container.querySelectorAll('.game-item');
      const q = query.toLowerCase().trim();
      items.forEach(item => { const teams = item.querySelector('.game-teams').textContent.toLowerCase(); const sport = item.dataset.sport.toLowerCase(); const match = !q || teams.includes(q) || sport.includes(q); item.style.display = match ? '' : 'none'; });
      container.querySelectorAll('.sport-group').forEach(group => { const visible = group.querySelectorAll('.game-item:not([style*="none"])').length > 0; group.style.display = visible ? '' : 'none'; });
    }

    collapseAllSports() { $$('.sport-group').forEach(g => g.removeAttribute('open')); }

    selectGame(gameId, sport) {
      this.selectedGame = gameId; this.selectedSport = sport; this.selectedTeam = null;
      $$('.game-item').forEach(btn => btn.classList.remove('selected'));
      const selectedBtn = $(`.game-item[data-game-id="${gameId}"]`); if (selectedBtn) selectedBtn.classList.add('selected');
      const markets = this.oddsService.getFilteredMarkets({});
      const gameMarkets = markets.filter(m => m.id === gameId); if (gameMarkets.length === 0) return;
      const firstMarket = gameMarkets[0];
      $('#selected-game-title').textContent = `${firstMarket.homeTeam} vs ${firstMarket.awayTeam}`;
      $('#game-info').textContent = `${gameMarkets.length} markets`;
      this.showSelectionsPanel(true); this.renderSelections(gameMarkets); this.showMarketsPanel();
    }

    showSelectionsPanel(show) {
      const panel = $('#selections-panel'), resizer = $('#selections-resizer'), layout = $('.odds-layout');
      if (show) { panel.hidden = false; resizer.hidden = false; layout.style.gridTemplateColumns = '320px 4px 1fr 4px 1fr'; } else { panel.hidden = true; resizer.hidden = true; layout.style.gridTemplateColumns = '320px 1fr'; }
    }

    renderSelections(gameMarkets) {
      const container = $('#selections-list'); if (!container) return;
      const selectionsMap = new Map();
      gameMarkets.forEach(mkt => { mkt.selections.forEach(sel => { const key = sel.name; if (!selectionsMap.has(key)) { selectionsMap.set(key, { name: sel.name, markets: [], bestOdds: 0, bestBookmaker: '' }); } const entry = selectionsMap.get(key); entry.markets.push(mkt); mkt.bookmakerOdds.forEach(bm => { const o = bm.odds.find(x => x.selection === sel.name); if (o && o.odds > entry.bestOdds) { entry.bestOdds = o.odds; entry.bestBookmaker = bm.bookmakerName; } }); }); });
      const selections = Array.from(selectionsMap.values()).sort((a, b) => b.bestOdds - a.bestOdds);
      let html = ''; selections.forEach(sel => { html += `<button class="selection-item" data-selection="${sel.name}" data-count="${sel.markets.length}"><span class="selection-name">${sel.name}</span><span class="selection-stats"><span class="selection-odds">${formatOdds(sel.bestOdds)}</span><span class="selection-count">${sel.markets.length} markets</span><span class="selection-bookie">${sel.bestBookmaker}</span></span></button>`; });
      container.innerHTML = html || '<div class="empty-state">No selections found</div>';
      $$('.selection-item', container).forEach(btn => { btn.addEventListener('click', () => this.selectTeam(btn.dataset.selection, gameMarkets)); });
    }

    selectTeam(selectionName, gameMarkets) {
      this.selectedTeam = selectionName; this.selectedMarketType = '';
      $$('.selection-item').forEach(btn => btn.classList.remove('selected'));
      const selectedBtn = $(`.selection-item[data-selection="${selectionName}"]`); if (selectedBtn) selectedBtn.classList.add('selected');
      $('#selected-team-title').textContent = selectionName;
      $('#add-team-best-to-slip').disabled = false;
      this.renderTeamMarkets(gameMarkets, selectionName);
    }

    filterMarketsByType(type) { this.selectedMarketType = type; if (this.selectedGame && this.selectedTeam) { const markets = this.oddsService.getFilteredMarkets({}); const gameMarkets = markets.filter(m => m.id === this.selectedGame); this.renderTeamMarkets(gameMarkets, this.selectedTeam); } }

    renderTeamMarkets(gameMarkets, selectionName) {
      const container = $('#markets-list'); if (!container) return;
      let markets = gameMarkets;
      if (this.selectedMarketType) markets = markets.filter(m => m.marketId === this.selectedMarketType);
      const byMarketType = {}; markets.forEach(mkt => { if (!byMarketType[mkt.marketName]) byMarketType[mkt.marketName] = []; byMarketType[mkt.marketName].push(mkt); });
      const filterSelect = $('#market-type-filter'); if (filterSelect) { const currentValue = filterSelect.value; const options = ['<option value="">All Market Types</option>']; Object.keys(byMarketType).sort().forEach(mt => { options.push(`<option value="${mt}" ${mt === currentValue ? 'selected' : ''}>${mt}</option>`); }); filterSelect.innerHTML = options.join(''); }
      let html = ''; Object.entries(byMarketType).sort(([a], [b]) => a.localeCompare(b)).forEach(([marketName, mkts]) => {
        const sportColor = getSportColor(mkts[0]?.sport || '');
        const allBookies = new Map(); mkts.forEach(mkt => { mkt.bookmakerOdds.forEach(bm => { const o = bm.odds.find(x => x.selection === selectionName); if (o) { if (!allBookies.has(bm.bookmakerName) || o.odds > allBookies.get(bm.bookmakerName).odds) { allBookies.set(bm.bookmakerName, { odds: o.odds, trend: o.trend, bookmaker: bm.bookmaker, market: mkt }); } } }); });
        const bookies = Array.from(allBookies.entries()).map(([name, data]) => ({ name, ...data })).sort((a, b) => b.odds - a.odds);
        if (bookies.length === 0) { html += `<div class="market-section"><header class="market-section-header" style="border-left-color: ${sportColor}"><span class="market-name">${marketName}</span><span class="market-count">No odds for ${selectionName}</span></header></div>`; return; }
        const best = bookies[0]; const implied = best ? (1 / best.odds) * 100 : 0; const overround = bookies.reduce((sum, b) => sum + (1 / b.odds), 0) * 100;
        html += `<div class="market-section"><header class="market-section-header" style="border-left-color: ${sportColor}"><span class="market-name">${marketName}</span><span class="market-stats"><span class="stat implied" title="Implied Probability">${implied.toFixed(1)}%</span><span class="stat overround" title="Overround">${overround.toFixed(1)}%</span></span></header><div class="bookies-grid">`;
        bookies.forEach((b, i) => { const isBest = i === 0; html += `<div class="bookie-card ${isBest ? 'best' : ''}" data-market-id="${b.market?.id}" data-selection="${selectionName}" data-odds="${b.odds}" data-bookmaker="${b.name}"><div class="bookie-header"><span class="bookie-name">${b.name}</span>${isBest ? '<span class="best-badge">BEST</span>' : ''}</div><div class="bookie-odds">${formatOdds(b.odds)}</div>${b.trend ? `<span class="trend ${b.trend}">${b.trend === 'up' ? '↑' : '↓'}</span>` : ''}${isBest ? '<button class="btn-add-selection" aria-label="Add to bet slip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>' : ''}</div>`; });
        html += '</div></div>';
      });
      container.innerHTML = html || '<div class="empty-state">No markets for this selection</div>';
      $$('.btn-add-selection', container).forEach(btn => { btn.addEventListener('click', (e) => { e.stopPropagation(); const card = btn.closest('.bookie-card'); this.addToBetSlip({ id: card.dataset.marketId + '-' + card.dataset.selection + '-' + Date.now(), event: $('#selected-game-title').textContent, market: card.closest('.market-section').querySelector('.market-name').textContent, selection: card.dataset.selection, odds: parseFloat(card.dataset.odds), bookmaker: card.dataset.bookmaker }); }); });
    }

    showMarketsPanel() {
      $('#selected-team-title').textContent = 'Select a team/selection';
      $('#add-team-best-to-slip').disabled = true;
      $('#market-type-filter').value = '';
      $('#markets-list').innerHTML = '<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg><h3>Select a team to view markets</h3><p>Choose a sport → pick a game → select a team/outcome</p></div>';
      // Reset grid to 2-column when no team selected
      const layout = $('.odds-layout');
      if (layout && this.selectedTeam === null) {
        layout.style.gridTemplateColumns = '320px 1fr';
      }
    }

    updateOddsViewData(d) {
      // Only update data in the existing 3-panel view without rebuilding
      const layout = $('.odds-layout');
      if (!layout) return;
      
      // Update markets panel if a team is selected
      if (this.selectedTeam && this.selectedGame) {
        const markets = this.oddsService.getFilteredMarkets({});
        const gameMarkets = markets.filter(m => m.id === this.selectedGame);
        this.renderTeamMarkets(gameMarkets, this.selectedTeam);
      }
      // Update selections panel if a game is selected
      else if (this.selectedGame) {
        const markets = this.oddsService.getFilteredMarkets({});
        const gameMarkets = markets.filter(m => m.id === this.selectedGame);
        this.renderSelections(gameMarkets);
      }
      // Otherwise just rebuild sports tree (preserves collapsed state)
      else {
        const sportsTree = $('#sports-tree');
        if (sportsTree) {
          const firstGameBtn = $('.game-item:not([style*="none"])');
          this.buildSportsTree();
          // Re-select previously selected game if still exists
          if (this.selectedGame) {
            const btn = $('.game-item[data-game-id="' + this.selectedGame + '"]');
            if (btn) btn.classList.add('selected');
          }
        }
      }
    }

    updateMarketsViewData(d) {
      const c = { popular: this.oddsService.getPopularMarkets(), match: this.oddsService.getMatchMarkets(), player: this.oddsService.getPlayerPropMarkets(), exotic: this.oddsService.getExoticMarkets(), futures: this.oddsService.getFuturesMarkets(), live: this.oddsService.getLiveMarkets() };
      Object.entries(c).forEach(([k, m]) => { const el = $('#' + k + '-markets'); if (el) el.innerHTML = this.ui.renderMarketCards(m); });
    }

    updateLiveViewData(d) {
      this.filterLiveEvents(this.filters.sport);
    }

    addSelectedTeamBestToSlip() {
      if (!this.selectedGame || !this.selectedTeam) return;
      const markets = this.oddsService.getFilteredMarkets({});
      const gameMarkets = markets.filter(m => m.id === this.selectedGame);
      let added = 0;
      gameMarkets.forEach(mkt => { mkt.selections.forEach(sel => { if (sel.name === this.selectedTeam) { const best = mkt.bookmakerOdds.map(bm => bm.odds.find(o => o.selection === sel.name)).filter(Boolean).sort((a, b) => b.odds - a.odds)[0]; if (best) { this.addToBetSlip({ id: mkt.id + '-' + sel.name + '-' + Date.now() + Math.random(), event: $('#selected-game-title').textContent, market: mkt.marketName, selection: sel.name, odds: best.odds, bookmaker: best.bookmakerName }); added++; } } }); });
      if (added > 0) { this.showToast('Added to bet slip', `${added} best odds for ${this.selectedTeam} added`, 'success'); }
    }

    // ==========================================================================
    // MARKETS VIEW
    // ==========================================================================

    renderMarkets() {
      const c = { popular: this.oddsService.getPopularMarkets(), match: this.oddsService.getMatchMarkets(), player: this.oddsService.getPlayerPropMarkets(), exotic: this.oddsService.getExoticMarkets(), futures: this.oddsService.getFuturesMarkets(), live: this.oddsService.getLiveMarkets() };
      Object.entries(c).forEach(([k, m]) => { const el = $('#' + k + '-markets'); if (el) el.innerHTML = this.ui.renderMarketCards(m); });
    }

    switchMarketTab(c) {
      $$('.market-tab').forEach(t => { const a = t.id === 'tab-' + c; t.setAttribute('aria-selected', a); t.classList.toggle('active', a); t.tabIndex = a ? 0 : -1; });
      $$('.tab-panel').forEach(p => { const a = p.id === 'panel-' + c; p.hidden = !a; p.classList.toggle('active', a); });
    }

    // ==========================================================================
    // LIVE BETTING
    // ==========================================================================

    renderLiveEvents() {
      const c = $('#live-events-container'); if (!c) return;
      const e = this.oddsService.getLiveEvents(this.filters.sport);
      $('#live-events-count').textContent = e.length;
      $('#live-markets-count').textContent = e.reduce((s, x) => s + x.markets.length, 0);
      if (e.length === 0) { c.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg><h3>No live events</h3><p>Check back when matches are in progress</p></div>'; return; }
      c.innerHTML = e.map(x => `<article class="live-event" data-event="${x.id}"><header class="live-event-header"><span class="live-indicator">LIVE</span><div class="live-event-sport"><div class="market-sport-icon" style="background:${getSportColor(x.sport)};width:28px;height:28px">${getSportIcon(x.sport)}</div><span class="live-event-teams">${x.homeTeam} vs ${x.awayTeam}</span><span class="live-event-score">${x.homeScore} - ${x.awayScore}</span></div><span class="live-event-time">${x.timeRemaining}</span></header><div class="live-markets">${x.markets.slice(0, 3).map(m => `<div class="live-market"><div class="live-market-header"><span class="live-market-name">${m.marketName}</span><span>${m.selections.length} selections</span></div><div class="live-selections">${m.selections.slice(0, 3).map(s => `<button class="live-selection" data-market="${m.id}" data-selection="${s.id}" data-odds="${s.baseOdds}"><span class="live-selection-name">${s.name}</span><span class="live-selection-odds">${formatOdds(s.baseOdds)}</span></button>`).join('')}</div></div>`).join('')}</div></article>`).join('');
      $$('.live-selection', c).forEach(b => b.addEventListener('click', e => { const s = { event: b.closest('.live-event').querySelector('.live-event-teams').textContent, market: b.closest('.live-market').querySelector('.live-market-name').textContent, selection: b.querySelector('.live-selection-name').textContent, odds: parseFloat(b.dataset.odds), bookmaker: b.closest('.live-market').querySelector('.live-market-name').textContent, live: true }; this.addToBetSlip(s); }));
    }

    filterLiveEvents(s) { this.filters.sport = s; this.renderLiveEvents(); }

    // ==========================================================================
    // BET SLIP
    // ==========================================================================

    addToBetSlip(i) { const ex = this.betSlip.find(b => b.id === i.id || (b.event === i.event && b.selection === i.selection)); if (ex) { this.showToast('Already added', 'This selection is already in your bet slip', 'warning'); return; } const bi = { id: i.id || i.event + '-' + i.selection + '-' + Date.now(), event: i.event, market: i.market, selection: i.selection, odds: i.odds, bookmaker: i.bestBookmaker || i.bookmaker, stake: 0, live: i.live || false }; this.betSlip.push(bi); this.ui.updateBetSlip(this.betSlip); this.ui.openBetSlip(); this.showToast('Added to bet slip', i.selection + ' @ ' + formatOdds(i.odds), 'success'); }
    clearBetSlip() { this.betSlip = []; this.ui.updateBetSlip(this.betSlip); this.showToast('Cleared', 'Bet slip has been cleared', 'info'); }
    placeBet() { const v = this.betSlip.filter(b => b.stake > 0); if (v.length === 0) { this.showToast('No stakes', 'Please enter stake amounts', 'warning'); return; } this.showToast('Bets placed', v.length + ' bet(s) submitted successfully', 'success'); this.clearBetSlip(); this.ui.closeBetSlip(); }
    addAllBestToSlip() { const m = $('#event-detail-body'); if (!m) return; const rows = m.querySelectorAll('.event-odds-table tbody tr'); let added = 0; rows.forEach(r => { const sel = r.querySelector('.selection-name').textContent; const bestOdds = r.querySelector('.odds-best').textContent; const bookie = r.querySelector('.bookmaker-badge').textContent; const market = r.closest('.event-market-section').querySelector('.market-type-badge').textContent; const event = $('#event-detail-title').textContent; const odds = parseFloat(bestOdds); if (!isNaN(odds)) { const id = event + '-' + market + '-' + sel + '-' + Date.now() + Math.random(); this.betSlip.push({ id, event, market, selection: sel, odds, bookmaker: bookie, stake: 0, live: false }); added++; }}); if (added > 0) { this.ui.updateBetSlip(this.betSlip); this.ui.openBetSlip(); this.ui.closeEventDetail(); this.showToast('Added to bet slip', added + ' best odds selections added', 'success'); } else { this.showToast('No valid odds', 'Could not add selections', 'warning'); } }

    // ==========================================================================
    // EXPORT
    // ==========================================================================

    exportOdds() { const m = this.oddsService.getFilteredMarkets(this.filters); const h = ['Event', 'Sport', 'Market', 'Selection', 'Best Odds', 'Bookmaker', '2nd Best Odds', 'Bookmaker', 'Edge %', 'Implied %', 'Overround %']; const r = m.flatMap(mkt => mkt.selections.map(sel => { const bookieOdds = mkt.bookmakerOdds.map(bm => { const o = bm.odds.find(x => x.selection === sel.name); return o ? { bookmaker: bm.bookmaker, bookmakerName: bm.bookmakerName, odds: o.odds, trend: o.trend } : null; }).filter(Boolean).sort((a, b) => b.odds - a.odds); const best = bookieOdds[0]; const second = bookieOdds[1]; const edge = best && second ? ((best.odds - second.odds) / second.odds) * 100 : 0; const implied = best ? (1 / best.odds) * 100 : 0; const allOdds = mkt.selections.flatMap(s => mkt.bookmakerOdds.map(bm => bm.odds.find(o => o.selection === s.name)?.odds).filter(Boolean)); const overround = allOdds.length ? allOdds.reduce((sum, o) => sum + 1 / o, 0) * 100 : 0; return [mkt.event, mkt.sport, mkt.marketName, sel.name, formatOdds(best?.odds), best?.bookmakerName || '-', formatOdds(second?.odds), second?.bookmakerName || '-', edge.toFixed(2), implied.toFixed(1), overround.toFixed(1)]; })); const csv = [h, ...r].map(x => x.map(c => '"' + c + '"').join(',')).join('\n'); const b = new Blob([csv], { type: 'text/csv' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'onlybets-odds-' + new Date().toISOString().split('T')[0] + '.csv'; a.click(); URL.revokeObjectURL(u); this.showToast('Exported', m.length + ' markets exported to CSV', 'success'); }
    exportArbitrage() { const o = this.oddsService.getArbitrageOpportunities(1); const h = ['Event', 'Market', 'Best Odds', 'Bookmaker', 'Edge %']; const r = o.map(x => [x.event, x.market, formatOdds(x.bestOdds), x.bestBookmaker, x.edge.toFixed(2)]); const csv = [h, ...r].map(x => x.map(c => '"' + c + '"').join(',')).join('\n'); const b = new Blob([csv], { type: 'text/csv' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'onlybets-arbitrage-' + new Date().toISOString().split('T')[0] + '.csv'; a.click(); URL.revokeObjectURL(u); this.showToast('Exported', o.length + ' arbitrage opportunities', 'success'); }
    exportData() { const data = { betSlip: this.betSlip, filters: this.filters, oddsFormat: this.oddsFormat, preferences: JSON.parse(localStorage.getItem('onlybets_prefs') || '{}') }; const b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'onlybets-data-' + new Date().toISOString().split('T')[0] + '.json'; a.click(); URL.revokeObjectURL(u); this.showToast('Exported', 'All data exported', 'success'); }

    // ==========================================================================
    // SETTINGS
    // ==========================================================================

    toggleDarkMode(on) { document.documentElement.setAttribute('data-theme', on ? 'dark' : 'light'); localStorage.setItem('onlybets_theme', on ? 'dark' : 'light'); }
    toggleCompactMode(on) { document.body.classList.toggle('compact', on); localStorage.setItem('onlybets_compact', on); }
    setAutoRefreshInterval(sec) { this.stopAutoRefresh(); if (sec > 0) { this.refreshInterval = setInterval(() => { if (this.autoRefresh && !document.hidden) this.oddsService.fetchAllOdds().catch(console.error); }, sec * 1000); } localStorage.setItem('onlybets_refresh', sec); }
    saveSettings() { const prefs = { theme: document.documentElement.getAttribute('data-theme') || 'dark', compact: document.body.classList.contains('compact'), refresh: parseInt($('#auto-refresh-interval')?.value || '30'), oddsFormat: $('#settings-odds-format')?.value || 'decimal', notifications: { arb: $('#notify-arb-toggle')?.checked, value: $('#notify-value-toggle')?.checked, live: $('#notify-live-toggle')?.checked } }; localStorage.setItem('onlybets_prefs', JSON.stringify(prefs)); this.ui.closeSettings(); this.showToast('Saved', 'Settings saved successfully', 'success'); }
    clearCache() { localStorage.removeItem('onlybets_prefs'); localStorage.removeItem('onlybets_theme'); localStorage.removeItem('onlybets_compact'); localStorage.removeItem('onlybets_refresh'); this.showToast('Cleared', 'Cache and settings cleared', 'info'); setTimeout(() => location.reload(), 500); }
    resetAllSettings() { if (confirm('Reset all settings to defaults?')) { this.clearCache(); } }
    loadPreferences() { try { const p = JSON.parse(localStorage.getItem('onlybets_prefs') || '{}'); this.oddsFormat = p.oddsFormat || 'decimal'; this.filters = { ...this.filters, ...p.filters }; this.autoRefresh = p.autoRefresh !== false; document.documentElement.setAttribute('data-theme', p.theme || 'dark'); document.body.classList.toggle('compact', p.compact || false); if (p.refresh) this.setAutoRefreshInterval(p.refresh); if ($('#settings-odds-format')) $('#settings-odds-format').value = p.oddsFormat || 'decimal'; if ($('#auto-refresh-interval')) $('#auto-refresh-interval').value = p.refresh || '30'; if ($('#notify-arb-toggle')) $('#notify-arb-toggle').checked = p.notifications?.arb !== false; if ($('#notify-value-toggle')) $('#notify-value-toggle').checked = p.notifications?.value !== false; if ($('#notify-live-toggle')) $('#notify-live-toggle').checked = p.notifications?.live !== false; if ($('#dark-mode-toggle')) $('#dark-mode-toggle').checked = p.theme !== 'light'; if ($('#compact-mode-toggle')) $('#compact-mode-toggle').checked = p.compact || false; } catch (e) { console.warn('Failed to load preferences:', e); } }
    savePreferences() { try { localStorage.setItem('onlybets_prefs', JSON.stringify({ oddsFormat: this.oddsFormat, filters: this.filters, autoRefresh: this.autoRefresh })); } catch (e) { console.warn('Failed to save preferences:', e); } }

    // ==========================================================================
    // HELPERS
    // ==========================================================================

    formatOdds(o) { return this.ui.formatOdds(o, this.oddsFormat); }
    formatTime(d) { const nd = new Date(d), nn = new Date(), diff = nd - nn; if (diff < 0) return 'Live'; if (diff < 60000) return 'Starting soon'; if (diff < 3600000) return Math.round(diff / 60000) + 'm'; if (diff < 86400000) return Math.round(diff / 3600000) + 'h'; return nd.toLocaleDateString(); }
    updateChartControls(s) { $$('.chart-control-btn').forEach(b => { b.classList.toggle('active', b.dataset.series === s); b.setAttribute('aria-pressed', b.dataset.series === s); }); }
    toggleMobileNav() { const nav = $('#nav-main'), overlay = $('#mobile-nav-overlay'), btn = $('#nav-toggle'); const open = nav.classList.toggle('active'); overlay.hidden = !open; btn.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; }
    closeMobileNav() { $('#nav-main').classList.remove('active'); $('#mobile-nav-overlay').hidden = true; $('#nav-toggle').setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  }

  // ==========================================================================
  // INITIALIZE
  // ==========================================================================

  const initializeApp = async () => {
    const oddsService = new OddsService();
    const swarmRouter = new SwarmRouter(oddsService);
    const chartManager = new ChartManager();
    const ui = new UIComponents();
    const app = new App({ oddsService, swarmRouter, chartManager, ui });
    await app.init();
    window.ONLYBETS = { app, oddsService, swarmRouter, chartManager, ui };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }
})();