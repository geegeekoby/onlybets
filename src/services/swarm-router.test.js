import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SwarmRouter } from '../src/services/swarm-router.js';

describe('SwarmRouter', () => {
  let oddsService;
  let swarmRouter;

  beforeEach(async () => {
    oddsService = {
      getMarkets: vi.fn(() => []),
      getLiveEvents: vi.fn(() => []),
      getArbitrageOpportunities: vi.fn(() => []),
      getAvailableBookmakers: vi.fn(() => [
        { id: 'tab', name: 'TAB', id: 'tab' },
        { id: 'sportsbet', name: 'Sportsbet', id: 'sportsbet' }
      ]),
      on: vi.fn(),
      emit: vi.fn()
    };
    
    swarmRouter = new SwarmRouter(oddsService);
    swarmRouter.initialize();
  });

  describe('initialization', () => {
    it('creates 12 agents', () => {
      expect(swarmRouter.agents.size).toBe(12);
    });

    it('creates nodes for visualization', () => {
      expect(swarmRouter.nodes.length).toBe(12);
    });

    it('loads config from localStorage', () => {
      expect(swarmRouter.strategy).toBeDefined();
    });
  });

  describe('agent management', () => {
    it('creates agents with correct roles', () => {
      const agents = Array.from(swarmRouter.agents.values());
      const roles = agents.map(a => a.role);
      expect(roles.filter(r => r === 'scan')).toHaveLength(3);
      expect(roles.filter(r => r === 'analyze')).toHaveLength(2);
      expect(roles.filter(r => r === 'arbitrage')).toHaveLength(2);
      expect(roles.filter(r => r === 'value')).toHaveLength(2);
      expect(roles.filter(r => r === 'route')).toHaveLength(1);
      expect(roles.filter(r => r === 'monitor')).toHaveLength(2);
    });

    it('updates agent status', () => {
      swarmRouter.updateAgentStatus('scanner-1', 'scanning');
      const agent = swarmRouter.agents.get('scanner-1');
      expect(agent.status).toBe('scanning');
    });

    it('updates all agents', () => {
      swarmRouter.updateAgentStatus('all', 'active');
      Array.from(swarmRouter.agents.values()).forEach(agent => {
        expect(agent.status).toBe('active');
      });
    });
  });

  describe('swarm control', () => {
    it('starts swarm', () => {
      swarmRouter.start();
      expect(swarmRouter.isRunning).toBe(true);
    });

    it('stops swarm', () => {
      swarmRouter.start();
      swarmRouter.stop();
      expect(swarmRouter.isRunning).toBe(false);
    });

    it('resets swarm', () => {
      swarmRouter.start();
      swarmRouter.reset();
      expect(swarmRouter.isRunning).toBe(false);
      expect(swarmRouter.performanceHistory.length).toBe(0);
      expect(swarmRouter.totalRequests).toBe(0);
    });
  });

  describe('configuration', () => {
    it('sets strategy', () => {
      swarmRouter.setStrategy('arbitrage');
      expect(swarmRouter.strategy).toBe('arbitrage');
    });

    it('sets parameters', () => {
      swarmRouter.setMinEdge(2.5);
      swarmRouter.setMaxStake(10);
      swarmRouter.setConfidence(90);
      expect(swarmRouter.minEdge).toBe(2.5);
      expect(swarmRouter.maxStake).toBe(10);
      expect(swarmRouter.confidence).toBe(90);
    });

    it('toggles bookmakers', () => {
      swarmRouter.setBookmakerEnabled('tab', false);
      expect(swarmRouter.enabledBookmakers.has('tab')).toBe(false);
      swarmRouter.setBookmakerEnabled('tab', true);
      expect(swarmRouter.enabledBookmakers.has('tab')).toBe(true);
    });
  });

  describe('agent roles', () => {
    it('filters agents by role', () => {
      const scanners = swarmRouter.getAgentsByRole('scan');
      const analyzers = swarmRouter.getAgentsByRole('analyze');
      expect(scanners.length).toBe(3);
      expect(analyzers.length).toBe(2);
    });
  });

  describe('health', () => {
    it('returns health status', () => {
      const health = swarmRouter.getHealth();
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('message');
    });

    it('calculates efficiency', () => {
      expect(typeof swarmRouter.getEfficiency()).toBe('number');
    });
  });

  describe('activity logging', () => {
    it('logs activity', () => {
      swarmRouter.logActivity('test', 'action', 'result');
      expect(swarmRouter.activityLog.length).toBe(1);
      expect(swarmRouter.activityLog[0]).toHaveProperty('agent', 'test');
      expect(swarmRouter.activityLog[0]).toHaveProperty('action', 'action');
      expect(swarmRouter.activityLog[0]).toHaveProperty('result', 'result');
    });

    it('limits activity log size', () => {
      for (let i = 0; i < 250; i++) {
        swarmRouter.logActivity('test', 'action', 'result');
      }
      expect(swarmRouter.activityLog.length).toBeLessThanOrEqual(200);
    });
  });

  describe('uptime', () => {
    it('formats uptime', () => {
      expect(swarmRouter.formatUptime()).toBe('0s');
    });
  });

  describe('value bets', () => {
    it('finds value bets', () => {
      const valueBets = swarmRouter.findValueBets();
      expect(Array.isArray(valueBets)).toBe(true);
    });
  });

  describe('route calculation', () => {
    it('calculates routes for different strategies', () => {
      const arbOpp = { bestOdds: 2.1, secondBestOdds: 2.05, edge: 2.4, bestBookmaker: 'TAB', secondBestBookmaker: 'Sportsbet', type: 'arbitrage' };
      const valueOpp = { bestOdds: 2.2, edge: 3.5, type: 'value', kellyStake: 2.5, bookmaker: 'TAB' };
      
      swarmRouter.setStrategy('arbitrage');
      const arbRoute = swarmRouter.calculateOptimalRoute(arbOpp);
      expect(arbRoute).toBeDefined();
      expect(arbRoute.type).toBe('arbitrage');
      
      swarmRouter.setStrategy('value-betting');
      const valueRoute = swarmRouter.calculateOptimalRoute(valueOpp);
      expect(valueRoute).toBeDefined();
      expect(valueRoute.type).toBe('value');
    });
  });
});