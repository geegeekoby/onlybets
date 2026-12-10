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