// BETSONLY - Standalone Version (IIFE)
(function() {
  'use strict';

  // ==========================================================================
  // Event Emitter
  // ==========================================================================
  class EventEmitter {
    constructor() {
      this.events = new Map();
      this.onceEvents = new Map();
    }
    on(event, listener) {
      if (!this.events.has(event)) this.events.set(event, new Set());
      this.events.get(event).add(listener);
      return this;
    }
    once(event, listener) {
      if (!this.onceEvents.has(event)) this.onceEvents.set(event, new Set());
      this.onceEvents.get(event).add(listener);
      return this;
    }
    off(event, listener) {
      this.events.get(event)?.delete(listener);
      this.onceEvents.get(event)?.delete(listener);
      return this;
    }
    emit(event, ...args) {
      this.events.get(event)?.forEach(l => { try { l(...args); } catch(e) { console.error(e); } });
      this.onceEvents.get(event)?.forEach(l => { try { l(...args); } catch(e) { console.error(e); } });
      this.onceEvents.get(event)?.clear();
      return this;
    }
  }

  // ==========================================================================
  // Constants
  // ==========================================================================
  const STORAGE_KEYS = {
    PREFERENCES: 'bets-only-preferences',
    BET_SLIP: 'bets-only-bet-slip',
    SWARM_CONFIG: 'bets-only-swarm-config',
    ODDS_CACHE: 'bets-only-odds-cache'
  };

  const BOOKMAKERS = [
    { id: 'tab', name: 'TAB', color: '#0066cc', logo: '🏛️', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
    { id: 'sportsbet', name: 'Sportsbet', color: '#e60012', logo: '🏃', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer', 'anytime_tryscorer', 'player_props'] },
    { id: 'ladbrokes', name: 'Ladbrokes', color: '#ff6600', logo: '🎯', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'same_game_multi'] },
    { id: 'neds', name: 'Neds', color: '#00a651', logo: '🏇', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
    { id: 'bet365', name: 'bet365', color: '#0073b7', logo: '🌐', markets: ['match_result', 'both_teams_to_score', 'over_under', 'asian_handicap', 'correct_score', 'first_goalscorer', 'player_shots', 'player_cards'] },
    { id: 'unibet', name: 'Unibet', color: '#00b3e6', logo: '🎲', markets: ['match_winner', 'handicap', 'totals', 'half_time_full_time', 'draw_no_bet', 'double_chance'] },
    { id: 'pointsbet', name: 'PointsBet', color: '#6c2dc7', logo: '📊', markets: ['spread', 'total', 'moneyline', 'player_points', 'player_rebounds', 'player_assists'] },
    { id: 'bluebet', name: 'BlueBet', color: '#0033a0', logo: '🔷', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4'] },
    { id: 'playup', name: 'PlayUp', color: '#00c851', logo: '📱', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer'] },
    { id: 'betfair', name: 'Betfair Exchange', color: '#ffd200', logo: '🔄', markets: ['back', 'lay', 'exchange'] }
  ];

  const SPORTS = [
    { id: 'soccer', name: 'Soccer', icon: '⚽', leagues: ['A-League', 'Premier League', 'Champions League'] },
    { id: 'afl', name: 'AFL', icon: '🏈', leagues: ['AFL', 'AFLW'] },
    { id: 'rugby-league', name: 'Rugby League', icon: '🏉', leagues: ['NRL', 'State of Origin'] },
    { id: 'rugby-union', name: 'Rugby Union', icon: '🏉', leagues: ['Super Rugby', 'Wallabies'] },
    { id: 'basketball', name: 'Basketball', icon: '🏀', leagues: ['NBA', 'NBL'] },
    { id: 'tennis', name: 'Tennis', icon: '🎾', leagues: ['ATP', 'WTA', 'Grand Slams'] },
    { id: 'cricket', name: 'Cricket', icon: '🏏', leagues: ['Big Bash', 'IPL', 'Test Cricket'] },
    { id: 'racing', name: 'Racing', icon: '🏇', leagues: ['Thoroughbred', 'Harness', 'Greyhounds'] },
    { id: 'golf', name: 'Golf', icon: '⛳', leagues: ['PGA Tour', 'Majors'] },
    { id: 'boxing', name: 'Boxing', icon: '🥊', leagues: ['Heavyweight', 'Title Fights'] },
    { id: 'mma', name: 'MMA/UFC', icon: '🥋', leagues: ['UFC', 'Bellator'] },
    { id: 'american-football', name: 'American Football', icon: '🏈', leagues: ['NFL', 'Super Bowl'] },
    { id: 'baseball', name: 'Baseball', icon: '⚾', leagues: ['MLB', 'World Series'] },
    { id: 'hockey', name: 'Ice Hockey', icon: '🏒', leagues: ['NHL', 'Stanley Cup'] },
    { id: 'esports', name: 'Esports', icon: '🎮', leagues: ['LoL', 'CS2', 'Dota 2'] }
  ];

  const MARKET_TYPES = [
    { id: 'head_to_head', name: 'Head to Head', category: 'match' },
    { id: 'match_winner', name: 'Match Winner', category: 'match' },
    { id: 'line', name: 'Line / Spread', category: 'spread' },
    { id: 'total', name: 'Total Points/Goals', category: 'totals' },
    { id: 'first_tryscorer', name: 'First Try Scorer', category: 'player' },
    { id: 'anytime_tryscorer', name: 'Anytime Try Scorer', category: 'player' },
    { id: 'player_points', name: 'Player Points', category: 'player' },
    { id: 'exacta', name: 'Exacta', category: 'exotic' },
    { id: 'quinella', name: 'Quinella', category: 'exotic' },
    { id: 'trifecta', name: 'Trifecta', category: 'exotic' },
    { id: 'first4', name: 'First 4', category: 'exotic' },
    { id: 'premiership_winner', name: 'Premiership Winner', category: 'futures' },
    { id: 'win', name: 'Win', category: 'racing' },
    { id: 'place', name: 'Place', category: 'racing' }
  ];

  const REFRESH_INTERVALS = { live: 5000, pre_match: 30000, futures: 300000 };

  // ==========================================================================
  // Helpers
  // ==========================================================================
  function formatOdds(odds, format = 'decimal') {
    if (odds == null || isNaN(odds)) return '-';
    switch (format) {
      case 'decimal': return odds.toFixed(2);
      case 'american': return odds >= 2.0 ? '+' + Math.round((odds - 1) * 100) : Math.round(-100 / (odds - 1));
      case 'fractional': {
        const num = Math.round((odds - 1) * 100), den = 100;
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const d = gcd(num, den); return (num/d) + '/' + (den/d);
      }
      default: return odds.toFixed(2);
    }
  }
  function formatPercent(v, d = 2) { return v == null ? '-' : (v > 0 ? '+' : '') + v.toFixed(d) + '%'; }
  function formatCurrency(v) { return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(v); }
  function debounce(fn, d) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), d); }; }
  function throttle(fn, l) { let t; return (...a) => { if (!t) { fn(...a); t = true; setTimeout(() => t = false, l); } }; }
  function randomBetween(min, max) { return Math.random() * (max - min) + min; }
  function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function generateId(p = '') { return p + Date.now() + '-' + Math.random().toString(36).substr(2, 9); }
  function calculateImpliedProbability(o) { return o > 0 ? 1/o : 0; }
  function calculateArbitrage(odds) { const p = odds.map(o => 1/o); const t = p.reduce((a,b)=>a+b,0); if (t >= 1) return null; return { stakes: p.map(v => v/t), profit: (1-t)*100 }; }
  function kellyCriterion(p, o, f = 1) { const b = o - 1, q = 1 - p; return Math.max(0, (b*p - q)/b * f); }

  // ==========================================================================
  // Odds Service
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
    }
    async initialize(bookmakers) {
      bookmakers.forEach(b => this.bookmakers.set(b.id, {...b, enabled: true}));
      this.generateMockData();
      this.startPeriodicUpdates();
      this.emit('initialized');
    }
    generateMockData() {
      this.generateMockEvents();
      this.generateMockMarkets();
      this.findArbitrageOpportunities();
      this.emit('odds:updated', { markets: this.markets, events: this.allEvents });
    }
    generateMockEvents() {
      const sports = SPORTS.map(s => s.id);
      const events = [];
      for (let i = 0; i < 15; i++) {
        const sport = sports[randomInt(0, sports.length-1)];
        const sInfo = SPORTS.find(s => s.id === sport);
        events.push({
          id: generateId('evt-'), sport, league: sInfo.leagues[randomInt(0, sInfo.leagues.length-1)],
          homeTeam: this.getRandomTeam(sport, 'home'), awayTeam: this.getRandomTeam(sport, 'away'),
          homeScore: randomInt(0,3), awayScore: randomInt(0,3), status: 'live',
          startTime: new Date(Date.now() - randomBetween(0, 7200000)).toISOString(),
          timeRemaining: this.getTimeRemaining(), markets: []
        });
      }
      for (let i = 0; i < 50; i++) {
        const sport = sports[randomInt(0, sports.length-1)];
        const sInfo = SPORTS.find(s => s.id === sport);
        events.push({
          id: generateId('evt-'), sport, league: sInfo.leagues[randomInt(0, sInfo.leagues.length-1)],
          homeTeam: this.getRandomTeam(sport, 'home'), awayTeam: this.getRandomTeam(sport, 'away'),
          homeScore: 0, awayScore: 0, status: 'upcoming',
          startTime: new Date(Date.now() + randomBetween(3600000, 604800000)).toISOString(),
          timeRemaining: null, markets: []
        });
      }
      this.allEvents = events;
    }
    getRandomTeam(sport) {
      const teams = {
        soccer: ['Sydney FC', 'Melbourne Victory', 'Melbourne City', 'Western United'],
        afl: ['Collingwood', 'Carlton', 'Essendon', 'Richmond', 'Melbourne'],
        'rugby-league': ['Penrith Panthers', 'Melbourne Storm', 'Sydney Roosters', 'South Sydney'],
        'rugby-union': ['NSW Waratahs', 'Queensland Reds', 'ACT Brumbies'],
        basketball: ['Sydney Kings', 'Melbourne United', 'Tasmania JackJumpers'],
        tennis: ['Djokovic', 'Alcaraz', 'Medvedev', 'Sinner'],
        cricket: ['Australia', 'India', 'England', 'Pakistan'],
        racing: ['Horse 1', 'Horse 2', 'Horse 3', 'Horse 4'],
        golf: ['Scheffler', 'McIlroy', 'Rahm', 'Morikawa'],
        boxing: ['Fury', 'Usyk', 'Joshua', 'Wilder'],
        mma: ['Makhachev', 'Volkanovski', 'Pereira'],
        'american-football': ['Chiefs', '49ers', 'Ravens', 'Bills'],
        baseball: ['Dodgers', 'Yankees', 'Braves'],
        hockey: ['Oilers', 'Panthers', 'Rangers'],
        esports: ['T1', 'G2', 'Gen.G']
      };
      const t = teams[sport] || ['Team A', 'Team B'];
      return t[randomInt(0, t.length-1)];
    }
    getTimeRemaining() { const m = randomInt(1,90); return m < 45 ? m + "'" : m === 45 ? 'HT' : m < 90 ? m + "'" : 'FT'; }
    generateMockMarkets() {
      const markets = [];
      this.allEvents.forEach(event => {
        const mTypes = MARKET_TYPES.filter(m => this.isMarketForSport(m.category, event.sport));
        mTypes.forEach(mt => {
          const selections = this.generateSelections(mt, event);
          const bookmakers = Array.from(this.bookmakers.values()).filter(b => b.enabled && b.markets.includes(mt.id)).slice(0, randomInt(3, 8));
          const bookmakerOdds = bookmakers.map(bm => {
            const baseOdds = selections.map(s => s.baseOdds * randomBetween(0.95, 1.08));
            const totalImplied = baseOdds.reduce((sum, o) => sum + 1/o, 0);
            const adjustedOdds = baseOdds.map(o => o * (totalImplied / (totalImplied - 0.05)));
            return {
              bookmaker: bm.id, bookmakerName: bm.name,
              odds: adjustedOdds.map((o,i) => ({ selection: selections[i].name, odds: Math.round(o*100)/100, trend: randomBetween(-1,1)>0?'up':'down' })),
              lastUpdate: new Date().toISOString()
            };
          });
          const allOdds = bookmakerOdds.flatMap(bo => bo.odds.map(o => ({...o, bookmaker: bo.bookmaker, bookmakerName: bo.bookmakerName})));
          const bestBySel = {};
          selections.forEach(sel => { const so = allOdds.filter(o => o.selection === sel.name); if (so.length) { so.sort((a,b)=>b.odds-a.odds); bestBySel[sel.name] = so[0]; } });
          const bestOdds = Object.values(bestBySel);
          const best = bestOdds.reduce((b,c) => c.odds > b.odds ? c : b, bestOdds[0]);
          const second = bestOdds.filter(o => o.bookmaker !== best.bookmaker).sort((a,b)=>b.odds-a.odds)[0];
          const market = {
            id: generateId('mkt-'), eventId: event.id, event: `${event.homeTeam} vs ${event.awayTeam}`,
            sport: event.sport, league: event.league, marketType: mt.category, marketName: mt.name, marketId: mt.id,
            selections: selections.map(s => ({id: s.id, name: s.name, baseOdds: s.baseOdds})),
            bookmakerOdds, bestOdds: best?.odds||0, bestBookmaker: best?.bookmakerName||'', bestSelection: best?.selection||'',
            secondBestOdds: second?.odds||0, secondBestBookmaker: second?.bookmakerName||'',
            edge: best && second ? ((best.odds - second.odds)/second.odds)*100 : 0,
            startTime: event.startTime, status: event.status, lastUpdate: new Date().toISOString()
          };
          markets.push(market);
          event.markets.push(market.id);
        });
      });
      this.markets = markets;
    }
    isMarketForSport(cat, sport) {
      const map = { soccer:['match','spread','totals','player','futures'], afl:['match','spread','totals','player','futures','exotic'], 'rugby-league':['match','spread','totals','player','futures'], basketball:['match','spread','totals','player','futures'], tennis:['match','spread','totals','player','futures'], cricket:['match','totals','player','futures'], racing:['racing','exotic'], golf:['futures','player'], boxing:['match','futures'], mma:['match','futures'], 'american-football':['match','spread','totals','player','futures'], baseball:['match','spread','totals','player','futures'], hockey:['match','spread','totals','player','futures'], esports:['match','futures'] };
      return map[sport]?.includes(cat) || false;
    }
    generateSelections(mt, event) {
      const t = { match:[{name:event.homeTeam,baseOdds:randomBetween(1.5,3.5)},{name:'Draw',baseOdds:randomBetween(3,4.5)},{name:event.awayTeam,baseOdds:randomBetween(1.5,3.5)}], spread:[{name:event.homeTeam+' -'+randomBetween(1.5,10.5).toFixed(1),baseOdds:randomBetween(1.85,1.95)},{name:event.awayTeam+' +'+randomBetween(1.5,10.5).toFixed(1),baseOdds:randomBetween(1.85,1.95)}], totals:[{name:'Over '+randomBetween(30,200).toFixed(1),baseOdds:randomBetween(1.85,1.95)},{name:'Under '+randomBetween(30,200).toFixed(1),baseOdds:randomBetween(1.85,1.95)}], player:[{name:'Over '+randomBetween(10,50)+'.5',baseOdds:randomBetween(1.7,2.2)},{name:'Under '+randomBetween(10,50)+'.5',baseOdds:randomBetween(1.7,2.2)}], exotic:[{name:'Exacta',baseOdds:randomBetween(10,100)},{name:'Quinella',baseOdds:randomBetween(5,50)},{name:'Trifecta',baseOdds:randomBetween(50,500)}], futures:[{name:event.homeTeam,baseOdds:randomBetween(3,20)},{name:event.awayTeam,baseOdds:randomBetween(3,20)},{name:'Field',baseOdds:randomBetween(5,30)}], racing:[{name:'Horse 1',baseOdds:randomBetween(2,15)},{name:'Horse 2',baseOdds:randomBetween(3,20)},{name:'Horse 3',baseOdds:randomBetween(4,25)}] };
      return (t[mt.category] || t.match).map((s,i) => ({...s, id: mt.id+'-'+i}));
    }
    findArbitrageOpportunities(minEdge = 1) {
      const opps = [];
      this.markets.forEach(m => {
        m.selections.forEach(sel => {
          const odds = m.bookmakerOdds.map(bm => bm.odds.find(o => o.selection === sel.name)).filter(Boolean);
          if (odds.length >= 2) {
            const best = odds.reduce((a,b)=>a.odds>b.odds?a:b);
            const second = odds.filter(o=>o.bookmaker!==best.bookmaker).reduce((a,b)=>a.odds>b.odds?a:b, odds[0]);
            if (second && best.odds > second.odds) {
              const edge = ((best.odds - second.odds)/second.odds)*100;
              if (edge >= minEdge) opps.push({id:generateId('arb-'),eventId:m.eventId,event:m.event,market:m.marketName,selection:sel.name,bestOdds:best.odds,bestBookmaker:best.bookmakerName,secondBestOdds:second.odds,secondBestBookmaker:second.bookmakerName,edge,startTime:m.startTime});
            }
          }
        });
      });
      this.arbitrageOpportunities = opps.sort((a,b)=>b.edge-a.edge);
      return this.arbitrageOpportunities;
    }
    async fetchAllOdds() {
      if (this.mockMode) {
        await new Promise(r => setTimeout(r, randomBetween(500,1500)));
        this.markets.forEach(m => {
          if (Math.random() < 0.3) {
            m.bookmakerOdds.forEach(bm => bm.odds.forEach(o => { const c = randomBetween(-0.05,0.05); o.odds = Math.max(1.01, Math.round((o.odds+c)*100)/100); o.trend = c>0?'up':c<0?'down':'stable'; }));
            this.recalculateBestOdds(m);
          }
        });
        this.findArbitrageOpportunities();
        this.lastUpdate = new Date();
        this.emit('odds:updated', { markets: this.markets, events: this.allEvents });
      }
    }
    recalculateBestOdds(m) {
      const allOdds = m.bookmakerOdds.flatMap(bo => bo.odds.map(o => ({...o, bookmaker: bo.bookmaker, bookmakerName: bo.bookmakerName})));
      const bestBySel = {};
      m.selections.forEach(sel => { const so = allOdds.filter(o => o.selection === sel.name); if (so.length) { so.sort((a,b)=>b.odds-a.odds); bestBySel[sel.name] = so[0]; } });
      const bestOdds = Object.values(bestBySel);
      const best = bestOdds.reduce((b,c)=>c.odds>b.odds?c:b, bestOdds[0]);
      const second = bestOdds.filter(o=>o.bookmaker!==best.bookmaker).sort((a,b)=>b.odds-a.odds)[0];
      m.bestOdds = best?.odds||0; m.bestBookmaker = best?.bookmakerName||''; m.bestSelection = best?.selection||'';
      m.secondBestOdds = second?.odds||0; m.secondBestBookmaker = second?.bookmakerName||'';
      m.edge = best && second ? ((best.odds-second.odds)/second.odds)*100 : 0; m.lastUpdate = new Date().toISOString();
    }
    startPeriodicUpdates() {
      setInterval(() => { if (this.mockMode && !document.hidden) this.fetchAllOdds().catch(console.error); }, REFRESH_INTERVALS.live);
      setInterval(() => { if (this.mockMode && !document.hidden) { this.generateMockEvents(); this.generateMockMarkets(); this.emit('odds:updated', {markets:this.markets, events:this.allEvents}); } }, REFRESH_INTERVALS.pre_match);
    }
    getMarkets() { return this.markets; }
    getEvents() { return this.allEvents; }
    getArbitrageOpportunities(minEdge = 1) { return this.arbitrageOpportunities.filter(o => o.edge >= minEdge); }
    getFilteredMarkets(f) {
      return this.markets.filter(m => {
        if (f.sport && m.sport !== f.sport) return false;
        if (f.market && m.marketId !== f.market) return false;
        if (f.bookmaker && m.bestBookmaker !== f.bookmaker) return false;
        if (f.event && !m.event.toLowerCase().includes(f.event.toLowerCase())) return false;
        if (f.timeframe) { const h = (new Date(m.startTime) - new Date())/3600000; if (f.timeframe==='now' && m.status!=='live') return false; if (f.timeframe==='1h' && h>1) return false; if (f.timeframe==='24h' && h>24) return false; if (f.timeframe==='week' && h>168) return false; }
        return true;
      });
    }
    getPopularMarkets() { return this.getFilteredMarkets({}).filter(m => ['head_to_head','match_winner','line','total'].includes(m.marketId)).slice(0,20); }
    getMatchMarkets() { return this.getFilteredMarkets({}).filter(m => ['match','spread'].includes(m.marketType)); }
    getPlayerPropMarkets() { return this.getFilteredMarkets({}).filter(m => m.marketType === 'player'); }
    getExoticMarkets() { return this.getFilteredMarkets({}).filter(m => ['exotic','racing'].includes(m.marketType)); }
    getFuturesMarkets() { return this.getFilteredMarkets({}).filter(m => m.marketType === 'futures'); }
    getLiveMarkets() { return this.getFilteredMarkets({}).filter(m => m.status === 'live'); }
    getLiveEvents(sport = '') { return this.allEvents.filter(e => e.status === 'live' && (!sport || e.sport === sport)).map(e => ({...e, markets: e.markets.map(id => this.markets.find(m=>m.id===id)).filter(Boolean)})); }
    getAvailableSports() { return SPORTS.filter(s => [...new Set(this.markets.map(m=>m.sport))].includes(s.id)); }
    getAvailableMarkets() { return MARKET_TYPES; }
    getAvailableBookmakers() { return Array.from(this.bookmakers.values()).filter(b=>b.enabled); }
    setBookmakerEnabled(id, en) { const b=this.bookmakers.get(id); if(b){b.enabled=en; this.emit('bookmaker:toggle',{id,enabled:en});} }
    refresh() { return this.fetchAllOdds(); }
    getLastUpdate() { return this.lastUpdate; }
  }

  // ==========================================================================
  // Swarm Router
  // ==========================================================================
  class SwarmRouter extends EventEmitter {
    constructor(oddsService) { super(); this.oddsService = oddsService; this.agents = new Map(); this.strategy = 'best-price'; this.minEdge = 1; this.maxStake = 5; this.confidence = 85; this.enabledBookmakers = new Set(); this.isRunning = false; this.performanceHistory = []; this.activityLog = []; this.nodes = []; this.efficiency = 0; this.totalRequests = 0; this.successfulRoutes = 0; }
    initialize() { this.createAgents(); this.createNodes(); this.loadConfig(); this.emit('initialized'); }
    createAgents() {
      const types = [{id:'scanner',name:'Market Scanner',role:'scan',count:3,color:'#3b82f6'},{id:'analyzer',name:'Odds Analyzer',role:'analyze',count:2,color:'#8b5cf6'},{id:'arbitrage',name:'Arbitrage Hunter',role:'arbitrage',count:2,color:'#f59e0b'},{id:'value',name:'Value Finder',role:'value',count:2,color:'#10b981'},{id:'router',name:'Route Optimizer',role:'route',count:1,color:'#ec4899'},{id:'monitor',name:'Live Monitor',role:'monitor',count:2,color:'#06b6d4'}];
      types.forEach(t => { for(let i=0;i<t.count;i++){ const id=t.id+'-'+(i+1); this.agents.set(id,{id,name:t.name+' '+(i+1),type:t.id,role:t.role,color:t.color,status:'idle',lastTask:null,tasksCompleted:0,successRate:100,avgLatency:0,currentTarget:null}); } });
    }
    createNodes() { this.nodes = Array.from(this.agents.values()).map((a,i)=>({...a,x:randomBetween(100,700),y:randomBetween(100,350),vx:0,vy:0,radius:20,connections:[],pulse:0})); }
    loadConfig() { try{ const c=JSON.parse(localStorage.getItem('bets-only-swarm-config')||'{}'); this.strategy=c.strategy||'best-price'; this.minEdge=c.minEdge||1; this.maxStake=c.maxStake||5; this.confidence=c.confidence||85; this.enabledBookmakers=new Set(c.enabledBookmakers||[]); }catch(e){ this.oddsService.getAvailableBookmakers().forEach(b=>this.enabledBookmakers.add(b.id)); } }
    saveConfig() { localStorage.setItem('bets-only-swarm-config',JSON.stringify({strategy:this.strategy,minEdge:this.minEdge,maxStake:this.maxStake,confidence:this.confidence,enabledBookmakers:Array.from(this.enabledBookmakers)})); }
    start() { if(this.isRunning) return; this.isRunning=true; this.startTime=Date.now(); this.updateAgentStatus('all','scanning'); this.runSwarmCycle(); this.emit('started'); this.logActivity('system','Swarm started','Strategy: '+this.strategy); }
    stop() { this.isRunning=false; this.updateAgentStatus('all','idle'); this.emit('stopped'); this.logActivity('system','Swarm stopped','Uptime: '+this.formatUptime()); }
    reset() { this.stop(); this.performanceHistory=[]; this.activityLog=[]; this.totalRequests=0; this.successfulRoutes=0; this.efficiency=0; this.agents.forEach(a=>{a.tasksCompleted=0;a.successRate=100;a.avgLatency=0;}); this.saveConfig(); this.emit('reset'); this.logActivity('system','Swarm reset','All statistics cleared'); }
    setStrategy(s) { this.strategy=s; this.saveConfig(); this.logActivity('config','Strategy changed',s); }
    setMinEdge(e) { this.minEdge=e; this.saveConfig(); }
    setMaxStake(s) { this.maxStake=s; this.saveConfig(); }
    setConfidence(c) { this.confidence=c; this.saveConfig(); }
    setBookmakerEnabled(b,en) { if(en) this.enabledBookmakers.add(b); else this.enabledBookmakers.delete(b); this.saveConfig(); }
    async runSwarmCycle() { if(!this.isRunning) return; const t=performance.now(); try{ await this.phaseScan(); const opps=await this.phaseAnalyze(); await this.phaseRoute(opps); await this.phaseMonitor(); this.recordPerformance(performance.now()-t,opps.length); }catch(e){ this.logActivity('error','Cycle error',e.message); } setTimeout(()=>this.runSwarmCycle(),randomBetween(2000,5000)); }
    async phaseScan() { const s=this.getAgentsByRole('scan'); const m=this.oddsService.getMarkets(); for(const a of s){ if(!this.isRunning) break; a.status='scanning'; a.currentTarget='Scanning '+m.length+' markets'; this.emit('agent:update',a); await new Promise(r=>setTimeout(r,randomBetween(100,300))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } this.totalRequests+=s.length; this.logActivity('scanner','Market scan complete',m.length+' markets scanned'); }
    async phaseAnalyze() { const ar=this.getAgentsByRole('arbitrage'), v=this.getAgentsByRole('value'), an=this.getAgentsByRole('analyze'); const opps=[]; for(const a of ar){ if(!this.isRunning) break; a.status='analyzing'; a.currentTarget='Hunting arbitrage'; this.emit('agent:update',a); const ao=this.oddsService.getArbitrageOpportunities(this.minEdge); opps.push(...ao.map(o=>({...o,type:'arbitrage',agent:a.id}))); await new Promise(r=>setTimeout(r,randomBetween(200,500))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } for(const a of v){ if(!this.isRunning) break; a.status='analyzing'; a.currentTarget='Finding value bets'; this.emit('agent:update',a); const vo=this.findValueBets(); opps.push(...vo.map(o=>({...o,type:'value',agent:a.id}))); await new Promise(r=>setTimeout(r,randomBetween(200,500))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } for(const a of an){ if(!this.isRunning) break; a.status='analyzing'; a.currentTarget='Analyzing odds movement'; this.emit('agent:update',a); await new Promise(r=>setTimeout(r,randomBetween(100,300))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } this.logActivity('analyzer','Analysis complete',opps.length+' opportunities found'); return opps; }
    async phaseRoute(opps) { const r=this.getAgentsByRole('route'); for(const a of r){ if(!this.isRunning) break; a.status='routing'; a.currentTarget='Routing '+opps.length+' opportunities'; this.emit('agent:update',a); for(const o of opps){ const route=this.calculateOptimalRoute(o); if(route){ this.successfulRoutes++; this.emit('opportunity:routed',{opportunity:o,route}); if(o.edge>=this.minEdge&&o.confidence>=this.confidence) this.emit('opportunity:found',o); } } await new Promise(r=>setTimeout(r,randomBetween(100,200))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } }
    async phaseMonitor() { const m=this.getAgentsByRole('monitor'); const le=this.oddsService.getLiveEvents(); for(const a of m){ if(!this.isRunning) break; a.status='monitoring'; a.currentTarget='Monitoring '+le.length+' live events'; this.emit('agent:update',a); await new Promise(r=>setTimeout(r,randomBetween(50,150))); a.tasksCompleted++; a.status='idle'; a.currentTarget=null; } }
    findValueBets() { const vb=[]; this.oddsService.getMarkets().forEach(m=>{ m.selections.forEach(sel=>{ const allOdds=m.bookmakerOdds.filter(bm=>this.enabledBookmakers.has(bm.bookmaker)).flatMap(bm=>bm.odds.filter(o=>o.selection===sel.name).map(o=>o.odds)); if(allOdds.length>=3){ const s=allOdds.sort((a,b)=>a-b); const fair=s[Math.floor(s.length/2)]; const fp=1/fair; m.bookmakerOdds.filter(bm=>this.enabledBookmakers.has(bm.bookmaker)).forEach(bm=>{ const so=bm.odds.find(o=>o.selection===sel.name); if(so){ const ip=1/so.odds; const edge=((fp-ip)/ip)*100; if(edge>this.minEdge){ const k=kellyCriterion(fp,so.odds,0.25); vb.push({id:generateId('val-'),eventId:m.eventId,event:m.event,market:m.marketName,selection:sel.name,odds:so.odds,bookmaker:bm.bookmakerName,fairOdds:Math.round(fair*100)/100,edge:Math.round(edge*100)/100,kellyStake:Math.round(k*10000)/100,confidence:Math.min(99,Math.round(50+edge*2)),type:'value'}); } } }); } }); }); return vb.sort((a,b)=>b.edge-a.edge).slice(0,20); }
    calculateOptimalRoute(o) { switch(this.strategy){ case 'best-price': return {type:'single',bookmaker:o.bestBookmaker,odds:o.bestOdds,stake:this.maxStake,expectedValue:o.edge}; case 'arbitrage': if(o.type==='arbitrage'){ const a=calculateArbitrage([o.bestOdds,o.secondBestOdds]); if(a) return {type:'arbitrage',legs:[{bookmaker:o.bestBookmaker,odds:o.bestOdds,stake:a.stakes[0]*this.maxStake},{bookmaker:o.secondBestBookmaker,odds:o.secondBestOdds,stake:a.stakes[1]*this.maxStake}],guaranteedProfit:a.profit,totalStake:this.maxStake}; } break; case 'value-betting': if(o.type==='value') return {type:'value',bookmaker:o.bookmaker,odds:o.odds,stake:Math.min(this.maxStake,o.kellyStake),expectedValue:o.edge,kellyFraction:o.kellyStake/this.maxStake}; break; case 'multi-book': const b=this.oddsService.getAvailableBookmakers().filter(bm=>this.enabledBookmakers.has(bm.id)); if(b.length>=2) return {type:'multi-book',legs:b.slice(0,3).map(bm=>({bookmaker:bm.name,odds:o.bestOdds,stake:this.maxStake/3})),averageOdds:o.bestOdds}; break; } return null; }
    getAgentsByRole(r) { return Array.from(this.agents.values()).filter(a=>a.role===r); }
    updateAgentStatus(id,s) { if(id==='all') this.agents.forEach(a=>{a.status=s; this.emit('agent:update',a);}); else { const a=this.agents.get(id); if(a){a.status=s; this.emit('agent:update',a);} } }
    recordPerformance(ct, of) { this.efficiency=this.totalRequests>0?Math.round((this.successfulRoutes/this.totalRequests)*10000)/100:0; this.performanceHistory.push({timestamp:Date.now(),cycleTime:ct,opportunitiesFound:of,efficiency:this.efficiency,activeAgents:Array.from(this.agents.values()).filter(a=>a.status!=='idle').length}); if(this.performanceHistory.length>100) this.performanceHistory.shift(); this.emit('swarm:update',{nodes:this.nodes,health:this.getHealth(),activity:this.activityLog.slice(-20),performance:this.performanceHistory}); }
    getHealth(){ const a=Array.from(this.agents.values()).filter(a=>a.status!=='idle').length, t=this.agents.size; if(!this.isRunning) return {status:'idle',message:'Swarm stopped'}; if(a===0) return {status:'healthy',message:'All agents idle'}; if(a<t*0.3) return {status:'healthy',message:a+'/'+t+' agents active'}; if(a<t*0.7) return {status:'warning',message:'High load: '+a+'/'+t+' agents busy'}; return {status:'error',message:'Overloaded: '+a+'/'+t+' agents busy'}; }
    getEfficiency() { return this.efficiency; }
    getNodes() { return this.nodes; }
    logActivity(a,ac,r){ this.activityLog.push({timestamp:Date.now(),agent:a,action:ac,result:r}); if(this.activityLog.length>200) this.activityLog.shift(); }
    formatUptime(){ if(!this.startTime) return '0s'; const ms=Date.now()-this.startTime; if(ms<60000) return Math.round(ms/1000)+'s'; if(ms<3600000) return Math.round(ms/60000)+'m'; return Math.round(ms/3600000)+'h'; }
    renderVisualization() { const c=document.getElementById('swarm-canvas'); if(!c) return; const ctx=c.getContext('2d'); const r=c.getBoundingClientRect(); c.width=r.width*devicePixelRatio; c.height=r.height*devicePixelRatio; ctx.scale(devicePixelRatio,devicePixelRatio); this.drawSwarm(ctx,r.width,r.height); if(this.isRunning) requestAnimationFrame(()=>this.renderVisualization()); }
    drawSwarm(ctx,w,h){ ctx.clearRect(0,0,w,h); this.updateNodePhysics(w,h); this.nodes.forEach(n=>{ n.connections.forEach(cId=>{ const t=this.nodes.find(x=>x.id===cId); if(t){ ctx.beginPath(); ctx.moveTo(n.x,n.y); ctx.lineTo(t.x,t.y); ctx.strokeStyle=n.color+'20'; ctx.lineWidth=1; ctx.stroke(); } }); const a=this.agents.get(n.id); const act=a&&a.status!=='idle'; if(act) n.pulse=Math.min(1,n.pulse+0.1); else n.pulse=Math.max(0,n.pulse-0.05); if(n.pulse>0){ const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.radius*3); g.addColorStop(0,n.color+Math.round(n.pulse*50).toString(16).padStart(2,'0')); g.addColorStop(1,n.color+'00'); ctx.beginPath(); ctx.arc(n.x,n.y,n.radius*3,0,Math.PI*2); ctx.fillStyle=g; ctx.fill(); } ctx.beginPath(); ctx.arc(n.x,n.y,n.radius,0,Math.PI*2); ctx.fillStyle=act?n.color:n.color+'80'; ctx.fill(); ctx.strokeStyle=n.color; ctx.lineWidth=2; ctx.stroke(); if(act){ ctx.beginPath(); ctx.arc(n.x+n.radius-4,n.y-n.radius+4,6,0,Math.PI*2); ctx.fillStyle='#10b981'; ctx.fill(); ctx.strokeStyle='#0a0e17'; ctx.lineWidth=2; ctx.stroke(); } ctx.font='10px Inter'; ctx.fillStyle='#d1d5db'; ctx.textAlign='center'; ctx.fillText(n.name.split(' ')[0],n.x,n.y+n.radius+14); }); }
    updateNodePhysics(w,h){ const fs=0.01, rs=1000, cf=0.001; this.nodes.forEach(n=>{ this.nodes.forEach(o=>{ if(n===o) return; const dx=n.x-o.x, dy=n.y-o.y, d=Math.sqrt(dx*dx+dy*dy)||1, f=rs/(d*d); n.vx+=(dx/d)*f; n.vy+=(dy/d)*f; }); const cx=w/2-n.x, cy=h/2-n.y; n.vx+=cx*cf; n.vy+=cy*cf; n.connections.forEach(cId=>{ const t=this.nodes.find(x=>x.id===cId); if(t){ const dx=t.x-n.x, dy=t.y-n.y, d=Math.sqrt(dx*dx+dy*dy)||1, f=fs*(d-150); n.vx+=(dx/d)*f; n.vy+=(dy/d)*f; } }); n.vx*=0.9; n.vy*=0.9; n.x+=n.vx; n.y+=n.vy; const m=50; n.x=Math.max(m,Math.min(w-m,n.x)); n.y=Math.max(m,Math.min(h-m,n.y)); }); this.nodes.forEach(n=>{ const a=this.agents.get(n.id); if(!a) return; n.connections=[]; const rr={scan:['analyze','monitor'],analyze:['scan','arbitrage','value','route'],arbitrage:['analyze','route'],value:['analyze','route'],route:['arbitrage','value','analyze'],monitor:['scan','route']}[a.role]||[]; this.nodes.forEach(o=>{ const oa=this.agents.get(o.id); if(oa&&rr.includes(oa.role)&&Math.random()<0.3) n.connections.push(o.id); }); }); }
  }

  // ==========================================================================
  // Chart Manager (Simplified - uses Chart.js)
  // ==========================================================================
  class ChartManager {
    constructor() { this.charts = new Map(); this.data = { oddsHistory: new Map(), volumeHistory: new Map(), performanceHistory: [] }; this.filters = { sport: '', timeframe: '6h' }; this.chartType = 'line'; this.activeSeries = new Set(['best']); }
    initialize() { Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"; Chart.defaults.color = '#9ca3af'; Chart.defaults.plugins.legend.labels.usePointStyle = true; Chart.defaults.elements.point.radius = 0; Chart.defaults.elements.point.hoverRadius = 6; Chart.defaults.interaction.mode = 'index'; Chart.defaults.interaction.intersect = false; }
    renderDashboardCharts() { this.renderOddsDistributionChart(); this.renderVolumeChart(); }
    renderOddsDistributionChart() { const c=document.getElementById('odds-distribution-chart'); if(!c) return; if(this.charts.has('odds-dist')) this.charts.get('odds-dist').destroy(); const d=this.generateOddsDist(); this.charts.set('odds-dist', new Chart(c,{type:'bar',data:{labels:d.labels,datasets:[{label:'Markets',data:d.counts,backgroundColor:'rgba(16,185,129,0.6)',borderColor:'#10b981',borderWidth:1,borderRadius:4,maxBarThickness:40}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{title:{display:true,text:'Odds Range',color:'#9ca3af'}},y:{title:{display:true,text:'Number of Markets',color:'#9ca3af'},beginAtZero:true}}}})); }
    renderVolumeChart() { const c=document.getElementById('volume-chart'); if(!c) return; if(this.charts.has('volume')) this.charts.get('volume').destroy(); const d=this.generateVolume(); this.charts.set('volume', new Chart(c,{type:'doughnut',data:{labels:d.labels,datasets:[{data:d.values,backgroundColor:d.colors,borderWidth:2,borderColor:'#0a0e17',hoverOffset:8}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{font:{size:10},usePointStyle:true}},tooltip:{callbacks:{label:ctx=>ctx.label+': '+ctx.parsed+'%'}}},cutout:'65%'}})); }
    renderAll() { this.renderOddsTrendChart(); this.renderMarketEfficiencyChart(); this.renderBookmakerComparisonChart(); this.renderProfitabilityChart(); this.renderVolumeTrendsChart(); this.renderKellyChart(); }
    renderOddsTrendChart() { const c=document.getElementById('odds-trend-chart'); if(!c) return; if(this.charts.has('odds-trend')){ this.charts.get('odds-trend').destroy(); this.charts.delete('odds-trend'); } const d=this.generateOddsTrend(); const ds=[]; if(this.activeSeries.has('best')) ds.push({label:'Best Odds',data:d.best,borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',fill:this.chartType==='area',tension:0.3}); if(this.activeSeries.has('avg')) ds.push({label:'Average Odds',data:d.avg,borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,0.1)',fill:this.chartType==='area',tension:0.3,borderDash:[5,5]}); if(this.activeSeries.has('spread')) ds.push({label:'Spread',data:d.spread,borderColor:'#f59e0b',backgroundColor:'rgba(245,158,11,0.1)',fill:this.chartType==='area',tension:0.3,yAxisID:'y1'}); this.charts.set('odds-trend', new Chart(c,{type:this.chartType==='candlestick'?'candlestick':'line',data:{labels:d.labels,datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{position:'top'}},scales:{x:{type:'category',title:{display:true,text:'Time',color:'#9ca3af'}},y:{title:{display:true,text:'Odds',color:'#9ca3af'},min:1},y1:{type:'linear',display:false,position:'right',min:0}}}})); }
    renderMarketEfficiencyChart() { const c=document.getElementById('market-efficiency-chart'); if(!c) return; if(this.charts.has('mkt-eff')) this.charts.get('mkt-eff').destroy(); const d=this.generateMarketEff(); const colors=d.values.map(v=>v<2?'#10b981':v<5?'#f59e0b':v<10?'#f97316':'#ef4444'); this.charts.set('mkt-eff', new Chart(c,{type:'bar',data:{labels:d.markets,datasets:d.sports.map((sp,si)=>({label:sp,data:d.values.filter((_,mi)=>mi%d.markets.length===si).map(v=>v||0),backgroundColor:colors.filter((_,mi)=>mi%d.markets.length===si),borderWidth:1,borderRadius:4}))},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top'}},scales:{x:{stacked:true,title:{display:true,text:'Market Type',color:'#9ca3af'}},y:{stacked:true,title:{display:true,text:'Overround %',color:'#9ca3af'},beginAtZero:true}}}})); }
    renderBookmakerComparisonChart() { const c=document.getElementById('bookmaker-comparison-chart'); if(!c) return; if(this.charts.has('bm-comp')) this.charts.get('bm-comp').destroy(); const d=this.generateBookmakerComp(); this.charts.set('bm-comp', new Chart(c,{type:'radar',data:{labels:d.metrics,datasets:d.bookmakers.map((b,i)=>({label:b.name,data:b.values,borderColor:b.color,backgroundColor:b.color+'30',pointBackgroundColor:b.color,borderWidth:2,pointRadius:4}))},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top'}},scales:{r:{angleLines:{color:'#374151'},grid:{color:'#374151'},pointLabels:{color:'#9ca3af',font:{size:10}},ticks:{display:false},min:0,max:100}}}})); }
    renderProfitabilityChart() { const c=document.getElementById('profitability-chart'); if(!c) return; if(this.charts.has('profit')) this.charts.get('profit').destroy(); const d=this.generateProfit(); const roiColors = d.roi.map(v=>v>=0?'rgba(16,185,129,0.6)':'rgba(239,68,68,0.6)'); const roiBorders = d.roi.map(v=>v>=0?'#10b981':'#ef4444'); const scales = { y: { title: { display: true, text: 'ROI %', color: '#9ca3af' } }, y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Win Rate %', color: '#9ca3af' }, min: 0, max: 100, grid: { drawOnChartArea: false } } }; this.charts.set('profit', new Chart(c, { type: 'bar', data: { labels: d.strategies, datasets: [ { label: 'ROI %', data: d.roi, backgroundColor: roiColors, borderColor: roiBorders, borderWidth: 1, borderRadius: 4 }, { label: 'Win Rate %', data: d.winRate, type: 'line', borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', yAxisID: 'y1', tension: 0.3, pointRadius: 4 } ] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: scales } })); }
    renderVolumeTrendsChart() { const c=document.getElementById('volume-trends-chart'); if(!c) return; if(this.charts.has('vol-trend')){ this.charts.get('vol-trend').destroy(); this.charts.delete('vol-trend'); } const d=this.generateVolumeTrends(); this.charts.set('vol-trend', new Chart(c,{type:'line',data:{labels:d.labels,datasets:[{label:'Total Volume',data:d.volume,borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,0.1)',fill:true,tension:0.3,yAxisID:'y'},{label:'Liquidity',data:d.liquidity,borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',fill:true,tension:0.3,yAxisID:'y1'},{label:'Active Markets',data:d.markets,borderColor:'#f59e0b',backgroundColor:'rgba(245,158,11,0.1)',fill:false,tension:0.3,borderDash:[5,5],yAxisID:'y1'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top'}},scales:{x:{type:'category',title:{display:true,text:'Time',color:'#9ca3af'}},y:{title:{display:true,text:'Volume (AUD)',color:'#9ca3af'},beginAtZero:true},y1:{title:{display:true,text:'Liquidity / Markets',color:'#9ca3af'},beginAtZero:true,grid:{drawOnChartArea:false}}}}})); }
    renderKellyChart() { const c=document.getElementById('kelly-chart'); if(!c) return; if(this.charts.has('kelly')) this.charts.get('kelly').destroy(); const d=this.generateKelly(); this.charts.set('kelly', new Chart(c,{type:'scatter',data:{datasets:[{label:'Recommended Stakes',data:d.points,backgroundColor:ctx=>{const k=ctx.raw.kelly; return k>3?'#10b981':k>1?'#f59e0b':'#ef4444';},borderColor:'#1f2937',borderWidth:1,pointRadius:ctx=>Math.max(4,Math.min(20,ctx.raw.kelly*3)),pointHoverRadius:ctx=>Math.max(8,Math.min(30,ctx.raw.kelly*4))}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>['Event: '+ctx.raw.event,'Selection: '+ctx.raw.selection,'Odds: '+ctx.raw.odds,'Edge: '+ctx.raw.edge+'%','Kelly: '+ctx.raw.kelly+'%']}}},scales:{x:{type:'linear',position:'bottom',title:{display:true,text:'Edge %',color:'#9ca3af'},min:0},y:{title:{display:true,text:'Odds',color:'#9ca3af'},min:1}}}})); }
    updateSwarmPerformance(p) { const c=document.getElementById('routing-performance-chart'); if(!c) return; if(!this.charts.has('swarm-perf')){ this.charts.set('swarm-perf', new Chart(c,{type:'line',data:{labels:[],datasets:[{label:'Cycle Time',borderColor:'#3b82f6',data:[],yAxisID:'y',tension:0.3},{label:'Opportunities',borderColor:'#10b981',data:[],yAxisID:'y1',tension:0.3},{label:'Efficiency',borderColor:'#f59e0b',data:[],yAxisID:'y1',tension:0.3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top'}},scales:{x:{type:'category',title:{display:true,text:'Time',color:'#9ca3af'}},y:{title:{display:true,text:'Cycle Time (ms)',color:'#9ca3af'},beginAtZero:true},y1:{title:{display:true,text:'Count / %',color:'#9ca3af'},beginAtZero:true,max:100,grid:{drawOnChartArea:false}}}}})); } const ch=this.charts.get('swarm-perf'); const l=p[p.length-1]; if(l){ const t=new Date(l.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'}); ch.data.labels.push(t); ch.data.datasets[0].data.push(l.cycleTime); ch.data.datasets[1].data.push(l.opportunitiesFound); ch.data.datasets[2].data.push(l.efficiency); if(ch.data.labels.length>50){ ch.data.labels.shift(); ch.data.datasets.forEach(d=>d.data.shift()); } ch.update('none'); } }
    generateOddsDist(){ const r=[{l:'1.01-1.50'},{l:'1.51-2.00'},{l:'2.01-3.00'},{l:'3.01-5.00'},{l:'5.01-10.00'},{l:'10.01-20.00'},{l:'20.01+' }]; return {labels:r.map(x=>x.l),counts:r.map(()=>Math.floor(Math.random()*200)+50)}; }
    generateVolume(){ const s=['Soccer','AFL','NRL','Basketball','Tennis','Racing','Cricket','Other']; const v=s.map(()=>Math.floor(Math.random()*30)+5); const t=v.reduce((a,b)=>a+b,0); return {labels:s,values:v.map(x=>Math.round(x/t*100)),colors:['#22c55e','#06b6d4','#ef4444','#f97316','#eab308','#8b5cf6','#14b8a6','#6b7280']}; }
    generateOddsTrend(){ const l=[]; const n=Date.now(); for(let i=6;i>=0;i--){ const d=new Date(n-i*3600000); l.push(d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})); } const b=2.1+Math.random()*0.5; return {labels:l,best:l.map(()=>b+(Math.random()-0.5)*0.3),avg:l.map((_,i)=>b+(Math.random()-0.5)*0.3-0.05),spread:l.map((_,i)=>(Math.random()-0.5)*0.5*100)}; }
    generateMarketEff(){ const m=['H2H','Line','Total','1st Scorer','Anytime Scorer','Correct Score','HT/FT','Margin','Exotics','Futures']; const s=['Soccer','AFL','NRL','NBA','Tennis','Cricket']; const v=[]; s.forEach((sp,si)=>m.forEach((mk,mi)=>v.push({x:mi,y:si,v:Math.random()*12}))); return {markets:m,sports:s,values:v}; }
    generateBookmakerComp(){ return {metrics:['Odds Quality','Market Depth','Speed','Reliability','Coverage','Uptime'],bookmakers:[{name:'TAB',color:'#0066cc',values:[85,70,75,60,80,70]},{name:'Sportsbet',color:'#e60012',values:[90,85,80,90,85,80]},{name:'Ladbrokes',color:'#ff6600',values:[80,90,85,75,70,75]},{name:'Neds',color:'#00a651',values:[75,80,90,70,75,70]},{name:'bet365',color:'#0073b7',values:[95,95,90,85,90,85]},{name:'Betfair',color:'#ffd200',values:[100,80,85,70,75,80]}]}; }
    generateProfit(){ return {strategies:['Best Price','Arbitrage','Value Betting','Multi-Book','Kelly Sizing'],roi:[2.3,0.8,4.1,1.5,3.2],winRate:[52,98,48,55,51]}; }
    generateVolumeTrends(){ const l=[]; const n=Date.now(); for(let i=6;i>=0;i--){ const d=new Date(n-i*3600000); l.push(d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})); } return {labels:l,volume:l.map(()=>Math.random()*500000+100000),liquidity:l.map(()=>Math.random()*100000+20000),markets:l.map(()=>Math.floor(Math.random()*200)+100)}; }
    generateKelly(){ const p=[]; const s=['Team A Win','Team B Win','Over 2.5','Under 2.5','Player X Over','Player Y Over','Draw','Exact Score']; for(let i=0;i<30;i++){ const e=Math.random()*15, o=1.5+Math.random()*8, k=Math.max(0,((o-1)*(e/100+1/o)-1)/(o-1)*100*0.25); p.push({x:e,y:o,kelly:Math.round(k*100)/100,edge:Math.round(e*100)/100,odds:Math.round(o*100)/100,event:'Event '+(i+1),selection:s[Math.floor(Math.random()*s.length)]}); } return {points:p}; }
    getTimeframeHours(){ switch(this.filters.timeframe){case'1h':return 1;case'6h':return 6;case'24h':return 24;case'7d':return 168;case'30d':return 720;default:return 6;} }
    updateFilters(f){ this.filters={...this.filters,...f}; this.renderAll(); }
    updateChartType(t){ this.chartType=t; this.renderOddsTrendChart(); }
    toggleSeries(s){ this.activeSeries.has(s)?this.activeSeries.delete(s):this.activeSeries.add(s); this.renderOddsTrendChart(); }
    updateData(d){ d.markets.forEach(m=>{ const k=m.sport+'-'+m.marketId; if(!this.data.oddsHistory.has(k)) this.data.oddsHistory.set(k,[]); const h=this.data.oddsHistory.get(k); h.push({ts:Date.now(),best:m.bestOdds,avg:m.secondBestOdds}); if(h.length>1000) h.shift(); }); }
  }

  // ==========================================================================
  // UI Components
  // ==========================================================================
  class UIComponents {
    constructor() { this.betSlip = []; this.oddsFormat = 'decimal'; }
    updateOddsFormat(f) { this.oddsFormat = f; document.querySelectorAll('[data-odds]').forEach(el=>{ const o=parseFloat(el.dataset.odds); if(!isNaN(o)) el.textContent=this.formatOdds(o); }); }
    formatOdds(o){ return formatOdds(o,this.oddsFormat); }
    openBetSlip(){ const m=document.getElementById('bet-slip-modal'); if(m){ m.hidden=false; document.body.style.overflow='hidden'; this.renderBetSlip(); } }
    closeBetSlip(){ const m=document.getElementById('bet-slip-modal'); if(m){ m.hidden=true; document.body.style.overflow=''; } }
    openEventDetail(mkt){ const m=document.getElementById('event-detail-modal'), b=document.getElementById('event-detail-body'), t=document.getElementById('event-detail-title'); if(!m||!b) return; t.textContent=mkt.event; b.innerHTML=this.renderEventDetail(mkt); m.hidden=false; document.body.style.overflow='hidden'; }
    closeEventDetail(){ const m=document.getElementById('event-detail-modal'); if(m){ m.hidden=true; document.body.style.overflow=''; } }
    updateBetSlip(bs){ this.betSlip=bs; if(!document.getElementById('bet-slip-modal')?.hidden) this.renderBetSlip(); this.updateBetSlipBadge(); }
    updateBetSlipBadge(){ const b=document.querySelector('.bet-slip-badge'); if(b){ b.textContent=this.betSlip.length; b.style.display=this.betSlip.length>0?'flex':'none'; } }
    renderBetSlip(){ const b=document.getElementById('bet-slip-body'), pb=document.getElementById('place-bet'); const ts=this.betSlip.reduce((s,b)=>s+(b.stake||0),0), hs=this.betSlip.some(b=>b.stake>0); if(this.betSlip.length===0){ b.innerHTML='<div class="bet-slip-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><h3>Bet slip is empty</h3><p>Add selections from any market</p></div>'; pb.disabled=true; return; } b.innerHTML=this.betSlip.map((bet,i)=>`<div class="bet-slip-item" data-index="${i}"><div class="bet-slip-item-info"><div class="bet-slip-item-event">${bet.event}</div><div class="bet-slip-item-selection">${bet.market} • ${bet.selection}</div></div><div class="bet-slip-item-odds">${this.formatOdds(bet.odds)}</div><button class="bet-slip-item-remove" data-index="${i}" aria-label="Remove"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>`).join('')+`<div class="bet-slip-summary"><div class="bet-slip-row"><label>Total Stake</label><input type="number" class="bet-slip-stake-input" placeholder="Enter total stake" step="0.5" min="0.5" value="${ts||''}" data-total="true"></div>${this.betSlip.map((bet,i)=>`<div class="bet-slip-row"><label>${bet.selection}</label><input type="number" class="bet-slip-stake-input" placeholder="Stake" step="0.5" min="0.5" value="${bet.stake||''}" data-index="${i}"></div>`).join('')}<div class="bet-slip-row total"><span>Total Stake</span><span>${formatCurrency(ts)}</span></div><div class="bet-slip-row total"><span>Potential Return</span><span>${formatCurrency(this.betSlip.reduce((s,b)=>s+(b.stake*b.odds),0))}</span></div></div>`; b.querySelectorAll('.bet-slip-item-remove').forEach(btn=>btn.addEventListener('click',()=>this.removeFromBetSlip(parseInt(btn.dataset.index)))); b.querySelectorAll('.bet-slip-stake-input').forEach(inp=>inp.addEventListener('input',()=>this.updateStake(inp))); pb.disabled=!hs; }
    removeFromBetSlip(i){ this.betSlip.splice(i,1); this.renderBetSlip(); this.updateBetSlipBadge(); }
    updateStake(inp){ const i=parseInt(inp.dataset.index), s=parseFloat(inp.value)||0; if(inp.dataset.total){ const p=s/this.betSlip.length; this.betSlip.forEach(b=>b.stake=Math.round(p*100)/100); }else if(i>=0&&i<this.betSlip.length){ this.betSlip[i].stake=s; } this.renderBetSlip(); }
    showToast(title,msg,type='info',dur=5000){ const c=document.getElementById('toast-container'); if(!c) return; const t=document.createElement('div'); t.className='toast '+type; t.innerHTML='<div class="toast-icon">'+this.getToastIcon(type)+'</div><div class="toast-content"><div class="toast-title">'+title+'</div><div class="toast-message">'+msg+'</div></div><button class="toast-close" aria-label="Dismiss"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'; t.querySelector('.toast-close').addEventListener('click',()=>t.remove()); c.appendChild(t); setTimeout(()=>{ t.style.animation='slideInRight 0.3s reverse'; setTimeout(()=>t.remove(),300); },dur); }
    getToastIcon(t){ const i={success:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',error:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',warning:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'}; return i[t]||i.info; }
    formatNumber(v){ return new Intl.NumberFormat('en-AU').format(v); }
    formatPercent(v){ return (v>0?'+':'')+v.toFixed(2)+'%'; }
    formatTime(d){ return new Date(d).toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit'}); }
    getSportIcon(s){ const i={soccer:'⚽',afl:'🏈','rugby-league':'🏉','rugby-union':'🏉',basketball:'🏀',tennis:'🎾',cricket:'🏏',racing:'🏇',golf:'⛳',boxing:'🥊',mma:'🥋','american-football':'🏈',baseball:'⚾',hockey:'🏒',esports:'🎮'}; return i[s]||'🏆'; }
    getSportColor(s){ const c={soccer:'#22c55e',afl:'#06b6d4','rugby-league':'#ef4444','rugby-union':'#dc2626',basketball:'#f97316',tennis:'#eab308',cricket:'#14b8a6',racing:'#8b5cf6',golf:'#84cc16',boxing:'#f43f5e',mma:'#ec4899','american-football':'#3b82f6',baseball:'#f97316',hockey:'#06b6d4',esports:'#a855f7'}; return c[s]||'#6b7280'; }
    renderEventDetail(mkt){ return mkt.markets.map(m=>{ const sportColor=this.getSportColor(m.sport); return `<section class="event-market-section"><header class="event-market-header"><span class="market-type-badge" style="background:${sportColor}20;color:${sportColor}">${m.marketName}</span><span class="market-sport">${m.sport}</span></header><table class="event-odds-table"><thead><tr><th>Selection</th><th>Best Odds</th><th>Bookmaker</th><th>All Bookmakers</th></tr></thead><tbody>${m.selections.map(sel=>{ const bookieOdds=m.bookmakerOdds.map(bm=>{ const o=bm.odds.find(x=>x.selection===sel.name); return o?{bookmaker:bm.bookmaker,bookmakerName:bm.bookmakerName,odds:o.odds,trend:o.trend}:null; }).filter(Boolean).sort((a,b)=>b.odds-a.odds); const best=bookieOdds[0]; return `<tr><td><span class="selection-name">${sel.name}</span></td><td><span class="odds-best">${this.formatOdds(best?.odds)}</span></td><td><span class="bookmaker-badge">${best?.bookmakerName||'-'}</span></td><td class="all-odds">${bookieOdds.map(bo=>`<span class="bookie-odds ${bo.trend}">${this.formatOdds(bo.odds)} <small>${bo.bookmakerName}</small></span>`).join('')}</td></tr>`; }).join('')}</tbody></table></section>`; }).join(''); }
  }

  // ==========================================================================
  // Main App
  // ==========================================================================
  class App extends EventEmitter {
    constructor({oddsService,swarmRouter,chartManager,ui}){ super(); this.oddsService=oddsService; this.swarmRouter=swarmRouter; this.chartManager=chartManager; this.ui=ui; this.currentView='dashboard'; this.oddsFormat='decimal'; this.filters={sport:'',market:'',bookmaker:'',timeframe:'1h',event:''}; this.pagination={page:1,perPage:50,total:0}; this.betSlip=[]; this.autoRefresh=true; this.refreshInterval=null; }
    async init(){ this.setupEventListeners(); this.loadPreferences(); await this.initializeServices(); this.renderInitialView(); this.startAutoRefresh(); this.showToast('Welcome to BETSONLY','Real-time odds aggregation active','success'); }
    setupEventListeners(){
      // Hash-based navigation
      window.addEventListener('hashchange', () => { const hash = window.location.hash.slice(1); if (hash && hash !== this.currentView) { this.handleViewChange(hash); } });
      const initialHash = window.location.hash.slice(1); if (initialHash) { this.handleViewChange(initialHash); }
      // Navigation clicks
      document.querySelectorAll('[data-view]').forEach(l=>l.addEventListener('click',e=>{e.preventDefault(); const v=e.currentTarget.dataset.view; window.location.hash=v; this.handleViewChange(v);}));
      document.querySelectorAll('.format-btn').forEach(b=>b.addEventListener('click',e=>this.handleFormatChange(e.currentTarget.dataset.format)));
      document.getElementById('refresh-btn')?.addEventListener('click',()=>this.handleRefresh());
      document.getElementById('sport-filter')?.addEventListener('change',e=>this.handleFilterChange('sport',e.target.value));
      document.getElementById('market-filter')?.addEventListener('change',e=>this.handleFilterChange('market',e.target.value));
      document.getElementById('bookmaker-filter')?.addEventListener('change',e=>this.handleFilterChange('bookmaker',e.target.value));
      document.getElementById('time-filter')?.addEventListener('change',e=>this.handleFilterChange('timeframe',e.target.value));
      document.getElementById('event-search')?.addEventListener('input',debounce(e=>this.handleFilterChange('event',e.target.value),300));
      document.getElementById('chart-sport')?.addEventListener('change',e=>this.chartManager.updateFilters({sport:e.target.value}));
      document.getElementById('chart-timeframe')?.addEventListener('change',e=>this.chartManager.updateFilters({timeframe:e.target.value}));
      document.getElementById('chart-type')?.addEventListener('change',e=>this.chartManager.updateChartType(e.target.value));
      document.querySelectorAll('.chart-control-btn').forEach(b=>b.addEventListener('click',e=>{const s=e.currentTarget.dataset.series; this.chartManager.toggleSeries(s); this.updateChartControls(s);}));
      document.querySelectorAll('.market-tab').forEach(t=>t.addEventListener('click',e=>this.switchMarketTab(e.currentTarget.id.replace('tab-',''))));
      document.getElementById('live-sport')?.addEventListener('change',e=>this.filterLiveEvents(e.target.value));
      document.getElementById('auto-refresh-toggle')?.addEventListener('click',()=>this.handleAutoRefreshToggle());
      document.getElementById('start-swarm')?.addEventListener('click',()=>this.swarmRouter.start());
      document.getElementById('stop-swarm')?.addEventListener('click',()=>this.swarmRouter.stop());
      document.getElementById('reset-swarm')?.addEventListener('click',()=>this.swarmRouter.reset());
      document.querySelectorAll('input[name="strategy"]').forEach(i=>i.addEventListener('change',e=>this.swarmRouter.setStrategy(e.target.value)));
      document.getElementById('min-edge')?.addEventListener('input',e=>{document.getElementById('min-edge-value').textContent=parseFloat(e.target.value).toFixed(1)+'%'; this.swarmRouter.setMinEdge(parseFloat(e.target.value));});
      document.getElementById('max-stake')?.addEventListener('input',e=>{document.getElementById('max-stake-value').textContent=e.target.value+'%'; this.swarmRouter.setMaxStake(parseInt(e.target.value));});
      document.getElementById('confidence')?.addEventListener('input',e=>{document.getElementById('confidence-value').textContent=e.target.value+'%'; this.swarmRouter.setConfidence(parseInt(e.target.value));});
      document.getElementById('close-bet-slip')?.addEventListener('click',()=>this.ui.closeBetSlip());
      document.getElementById('clear-bet-slip')?.addEventListener('click',()=>this.clearBetSlip());
      document.getElementById('place-bet')?.addEventListener('click',()=>this.placeBet());
      document.getElementById('bet-slip-modal')?.addEventListener('click',e=>{if(e.target===e.currentTarget) this.ui.closeBetSlip();});
      document.getElementById('close-event-detail')?.addEventListener('click',()=>this.ui.closeEventDetail());
      document.getElementById('event-detail-modal')?.addEventListener('click',e=>{if(e.target===e.currentTarget) this.ui.closeEventDetail();});
      document.getElementById('add-all-best-to-slip')?.addEventListener('click',()=>this.addAllBestToSlip());
      document.getElementById('export-odds')?.addEventListener('click',()=>this.exportOdds());
      // 3-panel odds view listeners
      document.getElementById('game-search')?.addEventListener('input',debounce(e=>this.filterSportsTree(e.target.value),300));
      document.getElementById('collapse-all-sports')?.addEventListener('click',()=>this.collapseAllSports());
      document.getElementById('market-type-filter')?.addEventListener('change',e=>this.filterMarketsByType(e.target.value));
      document.getElementById('add-team-best-to-slip')?.addEventListener('click',()=>this.addSelectedTeamBestToSlip());
      document.addEventListener('keydown',e=>{if(e.key==='Escape')this.ui.closeBetSlip(); if(e.key==='r'&&(e.ctrlKey||e.metaKey)){e.preventDefault();this.handleRefresh();} if(e.key==='b'&&(e.ctrlKey||e.metaKey)){e.preventDefault();this.ui.openBetSlip();}});
      this.oddsService.on('odds:updated',d=>this.onOddsUpdated(d));
      this.oddsService.on('connection:change',s=>this.updateConnectionStatus(s));
      this.swarmRouter.on('swarm:update',d=>this.onSwarmUpdate(d));
      this.swarmRouter.on('opportunity:found',o=>this.onOpportunityFound(o));
    }
    async initializeServices(){ await this.oddsService.initialize(BOOKMAKERS); this.swarmRouter.initialize(); this.chartManager.initialize(); this.populateFilters(); await this.oddsService.fetchAllOdds(); }
    populateFilters(){ const s=this.oddsService.getAvailableSports(), so=s.map(x=>`<option value="${x.id}">${x.name}</option>`).join(''); [document.getElementById('sport-filter'),document.getElementById('live-sport'),document.getElementById('chart-sport')].forEach(sel=>{if(sel)sel.innerHTML='<option value="">All Sports</option>'+so;}); const mk=this.oddsService.getAvailableMarkets(), mo=mk.map(m=>`<option value="${m.id}">${m.name}</option>`).join(''); if(document.getElementById('market-filter')) document.getElementById('market-filter').innerHTML='<option value="">All Markets</option>'+mo; const b=this.oddsService.getAvailableBookmakers(), bo=b.map(b=>`<option value="${b.id}">${b.name}</option>`).join(''); if(document.getElementById('bookmaker-filter')) document.getElementById('bookmaker-filter').innerHTML='<option value="">All Bookmakers</option>'+bo; this.populateBookmakerToggles(b); }
    populateBookmakerToggles(b){ const c=document.getElementById('bookmaker-toggles'); if(!c) return; c.innerHTML=b.map(bm=>`<label class="bookmaker-toggle active" data-bookmaker="${bm.id}"><input type="checkbox" checked value="${bm.id}"><span>${bm.name}</span></label>`).join(''); c.querySelectorAll('.bookmaker-toggle').forEach(t=>{ t.addEventListener('click',e=>{if(e.target.type==='checkbox')return; const i=t.querySelector('input'); i.checked=!i.checked; t.classList.toggle('active',i.checked); this.swarmRouter.setBookmakerEnabled(t.dataset.bookmaker,i.checked);}); t.querySelector('input').addEventListener('change',e=>{t.classList.toggle('active',e.target.checked); this.swarmRouter.setBookmakerEnabled(t.dataset.bookmaker,e.target.checked);}); }); }
    renderInitialView(){ this.showView(this.currentView); this.updateActiveNav(); this.ui.updateOddsFormat(this.oddsFormat); }
    showView(v){ document.querySelectorAll('.view').forEach(x=>x.classList.remove('active')); const view=document.getElementById(v); if(view) view.classList.add('active'); this.currentView=v; this.updateActiveNav(); switch(v){case'dashboard':this.renderDashboard();break;case'odds':this.renderOddsTable();break;case'swarm':this.renderSwarmView();break;case'charts':this.chartManager.renderAll();break;case'markets':this.renderMarkets();break;case'live':this.renderLiveEvents();break;} }
    updateActiveNav(){ document.querySelectorAll('.nav-link').forEach(l=>l.classList.toggle('active',l.dataset.view===this.currentView)); }
    handleViewChange(v){ if(v!==this.currentView){this.showView(v);this.savePreferences();} }
    handleFormatChange(f){ this.oddsFormat=f; document.querySelectorAll('.format-btn').forEach(b=>{b.classList.toggle('active',b.dataset.format===f);b.setAttribute('aria-pressed',b.dataset.format===f);}); this.ui.updateOddsFormat(f); this.savePreferences(); if(this.currentView==='odds')this.renderOddsTable(); if(this.currentView==='dashboard')this.renderDashboard(); if(this.currentView==='markets')this.renderMarkets(); if(this.currentView==='live')this.renderLiveEvents(); }
    handleFilterChange(f,v){ this.filters[f]=v; this.pagination.page=1; if(this.currentView==='odds')this.renderOddsTable(); if(this.currentView==='charts')this.chartManager.updateFilters({[f]:v}); if(this.currentView==='live')this.filterLiveEvents(v); this.savePreferences(); }
    async handleRefresh(){ const b=document.getElementById('refresh-btn'); b?.classList.add('loading'); b?.setAttribute('disabled','true'); try{ await this.oddsService.fetchAllOdds(); this.showToast('Refreshed','Odds updated successfully','success'); }catch(e){ this.showToast('Error','Failed to refresh odds','error'); }finally{ b?.classList.remove('loading'); b?.removeAttribute('disabled'); } }
    handleAutoRefreshToggle(){ this.autoRefresh=!this.autoRefresh; const b=document.getElementById('auto-refresh-toggle'), s=b?.querySelector('span'); if(this.autoRefresh){ b?.classList.remove('btn-secondary'); b?.classList.add('btn-primary'); s.textContent='Auto Refresh: ON'; this.startAutoRefresh(); }else{ b?.classList.remove('btn-primary'); b?.classList.add('btn-secondary'); s.textContent='Auto Refresh: OFF'; this.stopAutoRefresh(); } }
    startAutoRefresh(){ if(this.refreshInterval) return; this.refreshInterval=setInterval(()=>{if(this.autoRefresh&&!document.hidden)this.oddsService.fetchAllOdds().catch(console.error);},30000); }
    stopAutoRefresh(){ if(this.refreshInterval){clearInterval(this.refreshInterval);this.refreshInterval=null;} }
    onOddsUpdated(d){ this.updateMetrics(d); if(this.currentView==='dashboard')this.renderDashboard(); if(this.currentView==='odds')this.renderOddsTable(); if(this.currentView==='markets')this.renderMarkets(); if(this.currentView==='live')this.renderLiveEvents(); if(this.currentView==='charts')this.chartManager.updateData(d); this.updateLastUpdateTime(); }
    updateMetrics(d){ const m=d.markets||[], e=d.events||[], le=e.filter(x=>x.status==='live'); document.getElementById('total-markets').textContent=m.length.toLocaleString(); document.getElementById('live-events').textContent=le.length; document.getElementById('best-odds-count').textContent=m.filter(x=>x.bestOdds&&x.edge>1).length; document.getElementById('swarm-efficiency').textContent=this.swarmRouter.getEfficiency()+'%'; }
    updateLastUpdateTime(){ const e=document.getElementById('last-update'); if(e)e.textContent='Just now'; }
    updateConnectionStatus(s){ const i=document.querySelector('.status-indicator'), t=document.querySelector('.status-text'); if(i&&t){i.className='status-indicator '+s; t.textContent=s.charAt(0).toUpperCase()+s.slice(1);} }
    onSwarmUpdate(d){ this.renderSwarmNodes(d.nodes); this.updateSwarmHealth(d.health); this.renderActivityLog(d.activity); this.chartManager.updateSwarmPerformance(d.performance); }
    onOpportunityFound(o){ this.showToast('Arbitrage Opportunity',o.event+' - '+o.edge.toFixed(2)+'% edge','success',10000); this.addToBetSlip(o); }
    renderDashboard(){ this.renderArbitrageTable(); this.renderSwarmStatus(); this.chartManager.renderDashboardCharts(); }
    renderArbitrageTable(){ const t=document.getElementById('arbitrage-body'); if(!t) return; const o=this.oddsService.getArbitrageOpportunities(1); if(o.length===0){ t.innerHTML='<tr><td colspan="6" class="empty-state" style="padding:2rem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><h3>No arbitrage opportunities</h3><p>Minimum edge threshold: 1%</p></td></tr>'; return; } t.innerHTML=o.slice(0,10).map(x=>`<tr class="arb-row" data-event="${x.eventId}"><td><div class="event-info"><span class="event-name">${x.event}</span><span class="event-time">${this.formatTime(x.startTime)}</span></div></td><td><span class="market-badge">${x.market}</span></td><td class="odds-col">${this.formatOdds(x.bestOdds)}</td><td><span class="bookmaker-badge">${x.bestBookmaker}</span></td><td class="edge-col positive">${x.edge.toFixed(2)}%</td><td><button class="btn-icon" data-action="add-to-slip" data-event="${x.eventId}" aria-label="Add to bet slip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></td></tr>`).join(''); t.querySelectorAll('[data-action="add-to-slip"]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation(); const oo=o.find(x=>x.eventId===b.dataset.event); if(oo)this.addToBetSlip(oo);})); }
    renderSwarmStatus(){ const h=this.swarmRouter.getHealth(); this.updateSwarmHealth(h); this.renderSwarmNodes(this.swarmRouter.getNodes()); }
    updateSwarmHealth(h){ const d=document.querySelector('.health-dot'), t=document.querySelector('.health-text'); if(d&&t){d.className='health-dot '+h.status; t.textContent=h.message;} }
    renderSwarmNodes(n){ const c=document.getElementById('swarm-nodes'); if(!c) return; c.innerHTML=n.map(n=>{ const a=this.swarmRouter.agents.get(n.id); return `<div class="swarm-node ${a&&a.status!=='idle'?'active':''}" data-node="${n.id}"><div class="swarm-node-header"><span class="swarm-node-name">${n.name}</span><span class="swarm-node-status ${a?a.status:'idle'}"></span></div><div class="swarm-node-stats"><span>Tasks: ${a?a.tasksCompleted:0}</span><span>Success: ${a?a.successRate:100}%</span><span>Latency: ${a?a.avgLatency:0}ms</span></div></div>`; }).join(''); }
    renderActivityLog(a){ const c=document.getElementById('activity-log'); if(!c) return; c.innerHTML=a.slice(-50).reverse().map(e=>`<div class="activity-entry"><span class="activity-time">${this.formatTime(e.timestamp)}</span><span class="activity-agent">[${e.agent}]</span><span class="activity-action">${e.action}</span><span class="activity-result">${e.result}</span></div>`).join(''); }
    renderSwarmView(){ this.renderSwarmStatus(); this.swarmRouter.renderVisualization(); }
        renderOddsTable(){ const t=document.getElementById('odds-comparison-body'); if(!t) return; let m=this.oddsService.getFilteredMarkets(this.filters); this.pagination.total=m.length; const st=(this.pagination.page-1)*this.pagination.perPage; m=m.slice(st,st+this.pagination.perPage); if(m.length===0){ t.innerHTML='<tr><td colspan="11" class="empty-state" style="padding:2rem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><h3>No markets found</h3><p>Try adjusting your filters</p></td></tr>'; this.renderPagination(); return; } t.innerHTML=m.flatMap(mkt=>mkt.selections.map(sel=>{ const bookieOdds=mkt.bookmakerOdds.map(bm=>{ const o=bm.odds.find(x=>x.selection===sel.name); return o?{bookmaker:bm.bookmaker,bookmakerName:bm.bookmakerName,odds:o.odds,trend:o.trend}:null; }).filter(Boolean).sort((a,b)=>b.odds-a.odds); const best=bookieOdds[0]||null; const second=bookieOdds[1]||null; const edge=best&&second?((best.odds-second.odds)/second.odds)*100:0; const implied=best?.odds?(1/best.odds)*100:0; const allOdds=mkt.selections.flatMap(s=>mkt.bookmakerOdds.map(bm=>bm.odds.find(o=>o.selection===s.name)?.odds).filter(Boolean)); const overround=allOdds.length?allOdds.reduce((sum,o)=>sum+(1/(o||1)),0)*100:0; return `<tr data-market="${mkt.id}" data-selection="${sel.id}"><td><div class="event-info"><span class="event-name event-clickable" data-event-id="${mkt.id}">${mkt.event}</span><span class="event-time">${this.formatTime(mkt.startTime)}</span></div></td><td><span class="sport-badge" style="background:${this.getSportColor(mkt.sport)}20;color:${this.getSportColor(mkt.sport)}">${mkt.sport}</span></td><td>${mkt.marketName}</td><td><span class="selection-badge">${sel.name}</span></td><td class="odds-col"><div class="odds-cell"><span class="odds-value odds-best">${this.formatOdds(best?.odds)}</span><span class="bookmaker-badge">${best?.bookmakerName || '-'}</span></div></td><td class="bookmaker-col">${best?.bookmakerName || '-'}</td><td class="odds-col"><div class="odds-cell"><span class="odds-value">${this.formatOdds(second?.odds)}</span><span class="bookmaker-badge">${second?.bookmakerName || '-'}</span></div></td><td class="bookmaker-col">${second?.bookmakerName || '-'}</td><td class="edge-col ${edge>0?'positive':'negative'}">${edge>0?'+':''}${edge.toFixed(2)}%</td><td class="stats-col"><span class="stat implied" title="Implied Probability">${implied.toFixed(1)}%</span><span class="stat overround" title="Market Overround">${overround.toFixed(1)}%</span></td><td><button class="btn-icon" data-action="add-to-slip" data-market="${mkt.id}" data-selection="${sel.id}" aria-label="Add to bet slip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></td></tr>`; })).join(''); t.querySelectorAll('[data-action="add-to-slip"]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation(); const mkt=m.find(x=>x.id===b.dataset.market); if(mkt){ const sel=mkt.selections.find(s=>s.id===b.dataset.selection); if(sel){ const best=mkt.bookmakerOdds.map(bm=>bm.odds.find(o=>o.selection===sel.name)).filter(Boolean).sort((a,b)=>b.odds-a.odds)[0]; if(best)this.addToBetSlip({id:b.dataset.market+'-'+b.dataset.selection,event:mkt.event,market:mkt.marketName,selection:sel.name,odds:best.odds,bookmaker:best.bookmakerName}); }}})); t.querySelectorAll('.event-clickable').forEach(el=>el.addEventListener('click',()=>{ const mkt=m.find(x=>x.id===el.dataset.eventId); if(mkt) this.ui.openEventDetail(mkt); })); this.renderPagination(); }renderPagination(){ const c=document.getElementById('odds-pagination'); if(!c) return; const tp=Math.ceil(this.pagination.total/this.pagination.perPage); if(tp<=1){c.innerHTML='';return;} let h=''; h+=`<button class="pagination-btn" data-page="${this.pagination.page-1}" ${this.pagination.page===1?'disabled':''} aria-label="Previous"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg></button>`; for(let i=1;i<=tp;i++){ if(i===1||i===tp||(i>=this.pagination.page-1&&i<=this.pagination.page+1)) h+=`<button class="pagination-btn ${i===this.pagination.page?'active':''}" data-page="${i}">${i}</button>`; else if(i===this.pagination.page-2||i===this.pagination.page+2) h+=`<span class="pagination-ellipsis">...</span>`; } h+=`<button class="pagination-btn" data-page="${this.pagination.page+1}" ${this.pagination.page===tp?'disabled':''} aria-label="Next"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></button>`; c.innerHTML=h; c.querySelectorAll('.pagination-btn[data-page]').forEach(b=>b.addEventListener('click',()=>{this.pagination.page=parseInt(b.dataset.page);this.renderOddsTable();})); }
    renderMarkets(){ const c={popular:this.oddsService.getPopularMarkets(),match:this.oddsService.getMatchMarkets(),player:this.oddsService.getPlayerPropMarkets(),exotic:this.oddsService.getExoticMarkets(),futures:this.oddsService.getFuturesMarkets(),live:this.oddsService.getLiveMarkets()}; Object.entries(c).forEach(([k,m])=>{const el=document.getElementById(k+'-markets'); if(el)el.innerHTML=this.renderMarketCards(m);}); }
    renderMarketCards(m){ if(m.length===0) return '<div class="empty-state"><h3>No markets available</h3></div>'; return m.map(x=>`<article class="market-card" data-market="${x.id}"><div class="market-card-header"><div class="market-sport"><div class="market-sport-icon" style="background:${this.getSportColor(x.sport)}">${x.sport.charAt(0)}</div><span class="market-sport-name">${x.sport}</span></div><span class="market-type">${x.marketType}</span></div><div class="market-card-body"><div class="market-event">${x.event}</div><div class="market-selections">${x.selections.slice(0,4).map(s=>`<div class="selection"><span class="selection-name">${s.name}</span><span class="selection-odds">${this.formatOdds(s.baseOdds)}</span></div>`).join('')}${x.selections.length>4?'<span class="selection">+'+(x.selections.length-4)+' more</span>':''}</div></div><div class="market-card-footer"><span class="market-bookmaker">Best: ${x.bestBookmaker}</span><span class="market-edge">${x.edge>0?'+':''}${x.edge.toFixed(2)}% edge</span></div></article>`).join(''); }
    switchMarketTab(c){ document.querySelectorAll('.market-tab').forEach(t=>{const a=t.id==='tab-'+c; t.setAttribute('aria-selected',a); t.classList.toggle('active',a); t.tabIndex=a?0:-1;}); document.querySelectorAll('.tab-panel').forEach(p=>{const a=p.id==='panel-'+c; p.hidden=!a; p.classList.toggle('active',a);}); }
    renderLiveEvents(){ const c=document.getElementById('live-events-container'); if(!c) return; const e=this.oddsService.getLiveEvents(this.filters.sport); document.getElementById('live-events-count').textContent=e.length; document.getElementById('live-markets-count').textContent=e.reduce((s,x)=>s+x.markets.length,0); if(e.length===0){ c.innerHTML='<div class="empty-state" style="grid-column:1/-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg><h3>No live events</h3><p>Check back when matches are in progress</p></div>'; return; } c.innerHTML=e.map(x=>`<article class="live-event" data-event="${x.id}"><header class="live-event-header"><span class="live-indicator">LIVE</span><div class="live-event-sport"><div class="market-sport-icon" style="background:${this.getSportColor(x.sport)};width:28px;height:28px">${x.sport.charAt(0)}</div><span class="live-event-teams">${x.homeTeam} vs ${x.awayTeam}</span><span class="live-event-score">${x.homeScore} - ${x.awayScore}</span></div><span class="live-event-time">${x.timeRemaining}</span></header><div class="live-markets">${x.markets.slice(0,3).map(m=>`<div class="live-market"><div class="live-market-header"><span class="live-market-name">${m.marketName}</span><span>${m.selections.length} selections</span></div><div class="live-selections">${m.selections.slice(0,3).map(s=>`<button class="live-selection" data-market="${m.id}" data-selection="${s.id}" data-odds="${s.baseOdds}"><span class="live-selection-name">${s.name}</span><span class="live-selection-odds ">${this.formatOdds(s.baseOdds)}</span></button>`).join('')}</div></div>`).join('')}</div></article>`).join(''); c.querySelectorAll('.live-selection').forEach(b=>b.addEventListener('click',e=>{const s={event:b.closest('.live-event').querySelector('.live-event-teams').textContent,market:b.closest('.live-market').querySelector('.live-market-name').textContent,selection:b.dataset.selection,odds:parseFloat(b.dataset.odds),bookmaker:'Live',live:true}; this.addToBetSlip(s); b.style.transform='scale(0.95)'; setTimeout(()=>b.style.transform='',100);})); }
    filterLiveEvents(s){ this.filters.sport=s; this.renderLiveEvents(); }
    addToBetSlip(i){ const ex=this.betSlip.find(b=>b.id===i.id||(b.event===i.event&&b.selection===i.selection)); if(ex){this.showToast('Already added','This selection is already in your bet slip','warning'); return;} const bi={id:i.id||i.event+'-'+i.selection+'-'+Date.now(),event:i.event,market:i.market,selection:i.selection,odds:i.odds,bookmaker:i.bestBookmaker||i.bookmaker,stake:0,live:i.live||false}; this.betSlip.push(bi); this.ui.updateBetSlip(this.betSlip); this.ui.openBetSlip(); this.showToast('Added to bet slip',i.selection+' @ '+this.formatOdds(i.odds),'success'); }
    clearBetSlip(){ this.betSlip=[]; this.ui.updateBetSlip(this.betSlip); this.showToast('Cleared','Bet slip has been cleared','info'); }
    placeBet(){ const v=this.betSlip.filter(b=>b.stake>0); if(v.length===0){this.showToast('No stakes','Please enter stake amounts','warning'); return;} this.showToast('Bets placed',v.length+' bet(s) submitted successfully','success'); this.clearBetSlip(); this.ui.closeBetSlip(); }
    addAllBestToSlip(){ const m=document.getElementById('event-detail-body'); if(!m) return; const rows=m.querySelectorAll('.event-odds-table tbody tr'); let added=0; rows.forEach(r=>{ const sel=r.querySelector('.selection-name').textContent; const bestOdds=r.querySelector('.odds-best').textContent; const bookie=r.querySelector('.bookmaker-badge').textContent; const market=r.closest('.event-market-section').querySelector('.market-type-badge').textContent; const event=document.getElementById('event-detail-title').textContent; const odds=parseFloat(bestOdds); if(!isNaN(odds)){ const id=event+'-'+market+'-'+sel+'-'+Date.now()+Math.random(); this.betSlip.push({id,event,market,selection:sel,odds,bookmaker:bookie,stake:0,live:false}); added++; }}); if(added>0){ this.ui.updateBetSlip(this.betSlip); this.ui.openBetSlip(); this.ui.closeEventDetail(); this.showToast('Added to bet slip',added+' best odds selections added','success'); } else { this.showToast('No valid odds','Could not add selections','warning'); } }
    exportOdds(){ const m=this.oddsService.getFilteredMarkets(this.filters); const h=['Event','Sport','Market','Best Odds','Bookmaker','2nd Best Odds','Bookmaker','Edge %']; const r=m.map(x=>[x.event,x.sport,x.marketName,this.formatOdds(x.bestOdds),x.bestBookmaker,this.formatOdds(x.secondBestOdds),x.secondBestBookmaker,x.edge.toFixed(2)]); const csv=[h,...r].map(x=>x.map(c=>'"'+c+'"').join(',')).join('\n'); const b=new Blob([csv],{type:'text/csv'}), u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download='bets-only-odds-'+new Date().toISOString().split('T')[0]+'.csv'; a.click(); URL.revokeObjectURL(u); this.showToast('Exported',m.length+' markets exported to CSV','success'); }
    updateChartControls(s){ document.querySelectorAll('.chart-control-btn').forEach(b=>{b.classList.toggle('active',b.dataset.series===s); b.setAttribute('aria-pressed',b.dataset.series===s);}); }
    loadPreferences(){ try{ const p=JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFERENCES)||'{}'); this.oddsFormat=p.oddsFormat||'decimal'; this.filters={...this.filters,...p.filters}; this.autoRefresh=p.autoRefresh!==false; }catch(e){console.warn('Failed to load preferences:',e);} }
    savePreferences(){ try{ localStorage.setItem(STORAGE_KEYS.PREFERENCES,JSON.stringify({oddsFormat:this.oddsFormat,filters:this.filters,autoRefresh:this.autoRefresh})); }catch(e){console.warn('Failed to save preferences:',e);} }
    showToast(t,m,ty='info',d=5000){ this.ui.showToast(t,m,ty,d); }
    formatOdds(o){ return this.ui.formatOdds(o,this.oddsFormat); }
    formatTime(d){ const nd=new Date(d), nn=new Date(), diff=nd-nn; if(diff<0) return 'Live'; if(diff<60000) return 'Starting soon'; if(diff<3600000) return Math.round(diff/60000)+'m'; if(diff<86400000) return Math.round(diff/3600000)+'h'; return nd.toLocaleDateString(); }
    // ==========================================================================
    // 3-Panel Odds View Methods
    // ==========================================================================
    renderOddsTable(){ 
      this.selectedSport = null; 
      this.selectedGame = null; 
      this.selectedTeam = null; 
      this.selectedMarketType = ''; 
      this.buildSportsTree(); 
      this.showSelectionsPanel(false); 
      this.showMarketsPanel(); 
    }
    
    buildSportsTree(){ 
      const container = document.getElementById('sports-tree'); 
      if(!container) return; 
      const markets = this.oddsService.getFilteredMarkets({}); 
      const bySport = {}; 
      markets.forEach(m => { 
        if(!bySport[m.sport]) bySport[m.sport] = {}; 
        if(!bySport[m.sport][m.event]) bySport[m.sport][m.event] = { 
          id: m.id, 
          event: m.event, 
          sport: m.sport, 
          startTime: m.startTime, 
          homeTeam: m.homeTeam, 
          awayTeam: m.awayTeam, 
          status: m.status, 
          markets: [] 
        }; 
        bySport[m.sport][m.event].markets.push(m); 
      }); 
      
      let html = ''; 
      Object.keys(bySport).sort().forEach(sport => { 
        const games = Object.values(bySport[sport]); 
        const sportColor = this.getSportColor(sport); 
        const gameCount = games.length; 
        html += `<details class="sport-group" data-sport="${sport}" open>
          <summary class="sport-summary">
            <span class="sport-indicator" style="background:${sportColor}"></span>
            <span class="sport-name">${sport.charAt(0).toUpperCase() + sport.slice(1)}</span>
            <span class="sport-count">${gameCount}</span>
            <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </summary>
          <div class="games-list">`; 
        
        games.sort((a,b) => new Date(a.startTime) - new Date(b.startTime)).forEach(game => { 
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
      
      // Add click handlers for games
      container.querySelectorAll('.game-item').forEach(btn => { 
        btn.addEventListener('click', (e) => { 
          e.stopPropagation(); 
          const gameId = btn.dataset.gameId; 
          const sport = btn.dataset.sport; 
          this.selectGame(gameId, sport); 
        }); 
      }); 
    }
    
    filterSportsTree(query){ 
      const container = document.getElementById('sports-tree'); 
      if(!container) return; 
      const items = container.querySelectorAll('.game-item'); 
      const q = query.toLowerCase().trim(); 
      items.forEach(item => { 
        const teams = item.querySelector('.game-teams').textContent.toLowerCase(); 
        const sport = item.dataset.sport.toLowerCase(); 
        const match = !q || teams.includes(q) || sport.includes(q); 
        item.style.display = match ? '' : 'none'; 
      }); 
      // Show/hide sport groups based on visible games
      container.querySelectorAll('.sport-group').forEach(group => { 
        const visible = group.querySelectorAll('.game-item:not([style*="none"])').length > 0; 
        group.style.display = visible ? '' : 'none'; 
      }); 
    }
    
    collapseAllSports(){ 
      document.querySelectorAll('.sport-group').forEach(g => g.removeAttribute('open')); 
    }
    
    selectGame(gameId, sport){ 
      this.selectedGame = gameId; 
      this.selectedSport = sport; 
      this.selectedTeam = null; 
      
      // Update UI - highlight selected game
      document.querySelectorAll('.game-item').forEach(btn => btn.classList.remove('selected')); 
      const selectedBtn = document.querySelector(`.game-item[data-game-id="${gameId}"]`); 
      if(selectedBtn) selectedBtn.classList.add('selected'); 
      
      // Get game data and show selections panel
      const markets = this.oddsService.getFilteredMarkets({}); 
      const gameMarkets = markets.filter(m => m.id === gameId); 
      if(gameMarkets.length === 0) return; 
      
      const firstMarket = gameMarkets[0]; 
      const gameInfo = `${firstMarket.homeTeam} vs ${firstMarket.awayTeam} - ${firstMarket.sport}`; 
      
      document.getElementById('selected-game-title').textContent = `${firstMarket.homeTeam} vs ${firstMarket.awayTeam}`; 
      document.getElementById('game-info').textContent = `${gameMarkets.length} markets`; 
      
      this.showSelectionsPanel(true); 
      this.renderSelections(gameMarkets); 
      this.showMarketsPanel(); // Reset markets panel
    }
    
    showSelectionsPanel(show){ 
      const panel = document.getElementById('selections-panel'); 
      const resizer = document.getElementById('selections-resizer'); 
      if(show){ 
        panel.hidden = false; 
        resizer.hidden = false; 
      } else { 
        panel.hidden = true; 
        resizer.hidden = true; 
      } 
    }
    
    renderSelections(gameMarkets){ 
      const container = document.getElementById('selections-list'); 
      if(!container) return; 
      
      // Get all unique selections across all markets for this game
      const selectionsMap = new Map(); 
      gameMarkets.forEach(mkt => { 
        mkt.selections.forEach(sel => { 
          const key = sel.name; 
          if(!selectionsMap.has(key)){ 
            selectionsMap.set(key, { 
              name: sel.name, 
              markets: [], 
              bestOdds: 0, 
              bestBookmaker: '' 
            }); 
          } 
          const entry = selectionsMap.get(key); 
          entry.markets.push(mkt); 
          // Calculate best odds for this selection across all its markets
          mkt.bookmakerOdds.forEach(bm => { 
            const o = bm.odds.find(x => x.selection === sel.name); 
            if(o && o.odds > entry.bestOdds){ 
              entry.bestOdds = o.odds; 
              entry.bestBookmaker = bm.bookmakerName; 
            } 
          }); 
        }); 
      }); 
      
      const selections = Array.from(selectionsMap.values()).sort((a,b) => b.bestOdds - a.bestOdds); 
      
      let html = ''; 
      selections.forEach(sel => { 
        html += `<button class="selection-item" data-selection="${sel.name}" data-count="${sel.markets.length}">
          <span class="selection-name">${sel.name}</span>
          <span class="selection-stats">
            <span class="selection-odds">${this.formatOdds(sel.bestOdds)}</span>
            <span class="selection-count">${sel.markets.length} markets</span>
            <span class="selection-bookie">${sel.bestBookmaker}</span>
          </span>
        </button>`; 
      }); 
      
      container.innerHTML = html || '<div class="empty-state">No selections found</div>'; 
      
      // Add click handlers
      container.querySelectorAll('.selection-item').forEach(btn => { 
        btn.addEventListener('click', () => { 
          this.selectTeam(btn.dataset.selection, gameMarkets); 
        }); 
      }); 
    }
    
    selectTeam(selectionName, gameMarkets){ 
      this.selectedTeam = selectionName; 
      this.selectedMarketType = ''; 
      
      // Update UI
      document.querySelectorAll('.selection-item').forEach(btn => btn.classList.remove('selected')); 
      const selectedBtn = document.querySelector(`.selection-item[data-selection="${selectionName}"]`); 
      if(selectedBtn) selectedBtn.classList.add('selected'); 
      
      document.getElementById('selected-team-title').textContent = selectionName; 
      document.getElementById('add-team-best-to-slip').disabled = false; 
      
      this.renderTeamMarkets(gameMarkets, selectionName); 
    }
    
    filterMarketsByType(type){ 
      this.selectedMarketType = type; 
      if(this.selectedGame && this.selectedTeam){ 
        const markets = this.oddsService.getFilteredMarkets({}); 
        const gameMarkets = markets.filter(m => m.id === this.selectedGame); 
        this.renderTeamMarkets(gameMarkets, this.selectedTeam); 
      } 
    }
    
    renderTeamMarkets(gameMarkets, selectionName){ 
      const container = document.getElementById('markets-list'); 
      if(!container) return; 
      
      // Filter markets by type if selected
      let markets = gameMarkets; 
      if(this.selectedMarketType){ 
        markets = markets.filter(m => m.marketId === this.selectedMarketType); 
      } 
      
      // Group by market type
      const byMarketType = {}; 
      markets.forEach(mkt => { 
        if(!byMarketType[mkt.marketName]) byMarketType[mkt.marketName] = []; 
        byMarketType[mkt.marketName].push(mkt); 
      }); 
      
      // Populate market type filter
      const filterSelect = document.getElementById('market-type-filter'); 
      if(filterSelect){ 
        const currentValue = filterSelect.value; 
        const options = ['<option value="">All Market Types</option>']; 
        Object.keys(byMarketType).sort().forEach(mt => { 
          options.push(`<option value="${mt}" ${mt === currentValue ? 'selected' : ''}>${mt}</option>`); 
        }); 
        filterSelect.innerHTML = options.join(''); 
      } 
      
      let html = ''; 
      Object.entries(byMarketType).sort(([a],[b]) => a.localeCompare(b)).forEach(([marketName, mkts]) => { 
        const sportColor = this.getSportColor(mkts[0]?.sport || ''); 
        
        // Get all bookmaker odds for this selection in this market type
        const allBookies = new Map(); 
        mkts.forEach(mkt => { 
          mkt.bookmakerOdds.forEach(bm => { 
            const o = bm.odds.find(x => x.selection === selectionName); 
            if(o){ 
              if(!allBookies.has(bm.bookmakerName) || o.odds > allBookies.get(bm.bookmakerName).odds){ 
                allBookies.set(bm.bookmakerName, { 
                  odds: o.odds, 
                  trend: o.trend, 
                  bookmaker: bm.bookmaker, 
                  market: mkt 
                }); 
              } 
            } 
          }); 
        }); 
        
        const bookies = Array.from(allBookies.entries()) 
          .map(([name, data]) => ({ name, ...data })) 
          .sort((a,b) => b.odds - a.odds); 
        
        if(bookies.length === 0){ 
          html += `<div class="market-section">
            <header class="market-section-header" style="border-left-color: ${sportColor}">
              <span class="market-name">${marketName}</span>
              <span class="market-count">No odds for ${selectionName}</span>
            </header>
          </div>`; 
          return; 
        } 
        
        const best = bookies[0]; 
        const implied = best ? (1/best.odds)*100 : 0; 
        const overround = bookies.reduce((sum,b) => sum + (1/b.odds), 0) * 100; 
        
        html += `<div class="market-section">
          <header class="market-section-header" style="border-left-color: ${sportColor}">
            <span class="market-name">${marketName}</span>
            <span class="market-stats">
              <span class="stat implied" title="Implied Probability">${implied.toFixed(1)}%</span>
              <span class="stat overround" title="Overround">${overround.toFixed(1)}%</span>
            </span>
          </header>
          <div class="bookies-grid">`; 
        
        bookies.forEach((b, i) => { 
          const isBest = i === 0; 
          html += `<div class="bookie-card ${isBest ? 'best' : ''}" data-market-id="${b.market?.id}" data-selection="${selectionName}" data-odds="${b.odds}" data-bookmaker="${b.name}">
            <div class="bookie-header">
              <span class="bookie-name">${b.name}</span>
              ${isBest ? '<span class="best-badge">BEST</span>' : ''}
            </div>
            <div class="bookie-odds">${this.formatOdds(b.odds)}</div>
            ${b.trend ? `<span class="trend ${b.trend}">${b.trend === 'up' ? '↑' : '↓'}</span>` : ''}
            ${isBest ? '<button class="btn-add-selection" aria-label="Add to bet slip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>' : ''}
          </div>`; 
        }); 
        
        html += '</div></div>'; 
      }); 
      
      container.innerHTML = html || '<div class="empty-state">No markets for this selection</div>'; 
      
      // Add click handlers for add buttons
      container.querySelectorAll('.btn-add-selection').forEach(btn => { 
        btn.addEventListener('click', (e) => { 
          e.stopPropagation(); 
          const card = btn.closest('.bookie-card'); 
          this.addToBetSlip({ 
            id: card.dataset.marketId + '-' + card.dataset.selection + '-' + Date.now(), 
            event: document.getElementById('selected-game-title').textContent, 
            market: card.closest('.market-section').querySelector('.market-name').textContent, 
            selection: card.dataset.selection, 
            odds: parseFloat(card.dataset.odds), 
            bookmaker: card.dataset.bookmaker 
          }); 
        }); 
      }); 
    }
    
    showMarketsPanel(){ 
      // Reset markets panel to empty state
      document.getElementById('selected-team-title').textContent = 'Select a team/selection'; 
      document.getElementById('add-team-best-to-slip').disabled = true; 
      document.getElementById('market-type-filter').value = ''; 
      document.getElementById('markets-list').innerHTML = `<div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
        <h3>Select a team to view markets</h3>
        <p>Choose a sport → pick a game → select a team/outcome</p>
      </div>`; 
    }
    
    addSelectedTeamBestToSlip(){ 
      if(!this.selectedGame || !this.selectedTeam) return; 
      const markets = this.oddsService.getFilteredMarkets({}); 
      const gameMarkets = markets.filter(m => m.id === this.selectedGame); 
      let added = 0; 
      
      gameMarkets.forEach(mkt => { 
        mkt.selections.forEach(sel => { 
          if(sel.name === this.selectedTeam){ 
            const best = mkt.bookmakerOdds 
              .map(bm => bm.odds.find(o => o.selection === sel.name)) 
              .filter(Boolean) 
              .sort((a,b) => b.odds - a.odds)[0]; 
            if(best){ 
              this.addToBetSlip({ 
                id: mkt.id + '-' + sel.name + '-' + Date.now() + Math.random(), 
                event: document.getElementById('selected-game-title').textContent, 
                market: mkt.marketName, 
                selection: sel.name, 
                odds: best.odds, 
                bookmaker: best.bookmakerName 
              }); 
              added++; 
            } 
          } 
        }); 
      }); 
      
      if(added > 0){ 
        this.showToast('Added to bet slip', `${added} best odds for ${this.selectedTeam} added`, 'success'); 
      } 
    }
    getSportColor(s){ const c={soccer:'#22c55e',basketball:'#f97316',tennis:'#eab308',cricket:'#14b8a6',rugby:'#ef4444',afl:'#06b6d4',racing:'#8b5cf6',golf:'#84cc16',boxing:'#f43f5e',mma:'#ec4899','american-football':'#3b82f6',baseball:'#f97316',hockey:'#06b6d4',esports:'#a855f7'}; return c[s.toLowerCase()]||'#6b7280'; }
  }

  // ==========================================================================
  // Initialize
  // ==========================================================================
  const initializeApp = async () => {
    const oddsService = new OddsService();
    const swarmRouter = new SwarmRouter(oddsService);
    const chartManager = new ChartManager();
    const ui = new UIComponents();
    const app = new App({ oddsService, swarmRouter, chartManager, ui });
    await app.init();
    window.BETSONLY = { app, oddsService, swarmRouter, chartManager, ui };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }
})();