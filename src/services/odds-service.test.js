import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OddsService } from '../src/services/odds-service.js';

describe('OddsService', () => {
  let service;

  beforeEach(() => {
    service = new OddsService();
  });

  describe('initialization', () => {
    it('initializes with bookmakers', async () => {
      const bookmakers = [
        { id: 'tab', name: 'TAB', markets: ['h2h', 'line'] },
        { id: 'sportsbet', name: 'Sportsbet', markets: ['h2h', 'line'] }
      ];
      await service.initialize(bookmakers);
      expect(service.bookmakers.size).toBe(2);
      expect(service.bookmakers.get('tab').enabled).toBe(true);
    });
  });

  describe('mock data generation', () => {
    beforeEach(async () => {
      await service.initialize([
        { id: 'tab', name: 'TAB', markets: ['head_to_head', 'line', 'total'] },
        { id: 'sportsbet', name: 'Sportsbet', markets: ['head_to_head', 'line', 'total'] }
      ]);
    });

    it('generates events', () => {
      expect(service.events.length).toBeGreaterThan(0);
      expect(service.events.some(e => e.status === 'live')).toBe(true);
      expect(service.events.some(e => e.status === 'upcoming')).toBe(true);
    });

    it('generates markets', () => {
      expect(service.markets.length).toBeGreaterThan(0);
      expect(service.markets.every(m => m.selections.length > 0)).toBe(true);
      expect(service.markets.every(m => m.bookmakerOdds.length > 0)).toBe(true);
    });

    it('calculates best odds', () => {
      service.markets.forEach(market => {
        expect(market.bestOdds).toBeGreaterThan(0);
        expect(market.bestBookmaker).toBeTruthy();
        expect(market.edge).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('arbitrage detection', () => {
    beforeEach(async () => {
      await service.initialize([
        { id: 'tab', name: 'TAB', markets: ['head_to_head'] },
        { id: 'sportsbet', name: 'Sportsbet', markets: ['head_to_head'] }
      ]);
    });

    it('finds arbitrage opportunities', () => {
      const opps = service.getArbitrageOpportunities(0.1);
      expect(Array.isArray(opps)).toBe(true);
      opps.forEach(opp => {
        expect(opp.edge).toBeGreaterThanOrEqual(0.1);
        expect(opp.bestOdds).toBeGreaterThan(opp.secondBestOdds);
      });
    });

    it('filters by minimum edge', () => {
      const opps1 = service.getArbitrageOpportunities(1.0);
      const opps2 = service.getArbitrageOpportunities(5.0);
      expect(opps2.length).toBeLessThanOrEqual(opps1.length);
    });
  });

  describe('filtering', () => {
    beforeEach(async () => {
      await service.initialize([
        { id: 'tab', name: 'TAB', markets: ['head_to_head', 'line'] },
        { id: 'sportsbet', name: 'Sportsbet', markets: ['head_to_head', 'line'] }
      ]);
    });

    it('filters by sport', () => {
      const all = service.getFilteredMarkets({});
      const soccer = service.getFilteredMarkets({ sport: 'soccer' });
      expect(soccer.length).toBeLessThanOrEqual(all.length);
      soccer.forEach(m => expect(m.sport).toBe('soccer'));
    });

    it('filters by market type', () => {
      const h2h = service.getFilteredMarkets({ market: 'head_to_head' });
      h2h.forEach(m => expect(m.marketId).toBe('head_to_head'));
    });

    it('filters by timeframe', () => {
      const all = service.getFilteredMarkets({});
      const oneHour = service.getFilteredMarkets({ timeframe: '1h' });
      expect(oneHour.length).toBeLessThanOrEqual(all.length);
    });
  });

  describe('public API', () => {
    beforeEach(async () => {
      await service.initialize([
        { id: 'tab', name: 'TAB', markets: ['head_to_head'] }
      ]);
    });

    it('returns available sports', () => {
      const sports = service.getAvailableSports();
      expect(Array.isArray(sports)).toBe(true);
      expect(sports.length).toBeGreaterThan(0);
    });

    it('returns available markets', () => {
      const markets = service.getAvailableMarkets();
      expect(Array.isArray(markets)).toBe(true);
    });

    it('returns available bookmakers', () => {
      const bookmakers = service.getAvailableBookmakers();
      expect(Array.isArray(bookmakers)).toBe(true);
    });

    it('toggles bookmaker enabled', () => {
      service.setBookmakerEnabled('tab', false);
      expect(service.bookmakers.get('tab').enabled).toBe(false);
      service.setBookmakerEnabled('tab', true);
      expect(service.bookmakers.get('tab').enabled).toBe(true);
    });
  });

  describe('events', () => {
    beforeEach(async () => {
      await service.initialize([
        { id: 'tab', name: 'TAB', markets: ['head_to_head'] }
      ]);
    });

    it('emits odds:updated on fetch', async () => {
      const spy = vi.fn();
      service.on('odds:updated', spy);
      await service.fetchAllOdds();
      expect(spy).toHaveBeenCalled();
    });

    it('emits initialized on init', async () => {
      const service2 = new OddsService();
      const spy = vi.fn();
      service2.on('initialized', spy);
      await service2.initialize([{ id: 'tab', name: 'TAB', markets: ['h2h'] }]);
      expect(spy).toHaveBeenCalled();
    });
  });
});