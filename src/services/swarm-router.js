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