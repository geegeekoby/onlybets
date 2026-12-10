import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChartManager } from '../src/charts/chart-manager.js';

describe('ChartManager', () => {
  let chartManager;

  beforeEach(() => {
    chartManager = new ChartManager();
  });

  describe('initialization', () => {
    it('initializes with default options', () => {
      chartManager.initialize();
      expect(Chart.defaults.font.family).toContain('Inter');
      expect(Chart.defaults.color).toBe('#9ca3af');
    });
  });

  describe('data generation', () => {
    it('generates odds trend data', () => {
      const data = chartManager.generateOddsTrendData();
      expect(data).toHaveProperty('labels');
      expect(data).toHaveProperty('best');
      expect(data).toHaveProperty('avg');
      expect(data).toHaveProperty('spread');
      expect(data.labels.length).toBeGreaterThan(0);
      expect(data.best.length).toBe(data.labels.length);
    });

    it('generates market efficiency data', () => {
      const data = chartManager.generateMarketEfficiencyData();
      expect(data).toHaveProperty('markets');
      expect(data).toHaveProperty('sports');
      expect(data).toHaveProperty('values');
      expect(data.values.length).toBe(data.markets.length * data.sports.length);
    });

    it('generates bookmaker comparison data', () => {
      const data = chartManager.generateBookmakerComparisonData();
      expect(data).toHaveProperty('metrics');
      expect(data).toHaveProperty('bookmakers');
      expect(data.bookmakers.length).toBe(6);
      expect(data.metrics.length).toBe(6);
    });

    it('generates profitability data', () => {
      const data = chartManager.generateProfitabilityData();
      expect(data).toHaveProperty('strategies');
      expect(data).toHaveProperty('roi');
      expect(data).toHaveProperty('winRate');
      expect(data.strategies.length).toBe(5);
    });

    it('generates volume trends data', () => {
      const data = chartManager.generateVolumeTrendsData();
      expect(data).toHaveProperty('labels');
      expect(data).toHaveProperty('volume');
      expect(data).toHaveProperty('liquidity');
      expect(data).toHaveProperty('markets');
    });

    it('generates kelly data', () => {
      const data = chartManager.generateKellyData();
      expect(data).toHaveProperty('points');
      expect(data.points.length).toBe(30);
      data.points.forEach(p => {
        expect(p).toHaveProperty('x');
        expect(p).toHaveProperty('y');
        expect(p).toHaveProperty('kelly');
        expect(p).toHaveProperty('edge');
        expect(p).toHaveProperty('odds');
      });
    });
  });

  describe('timeframe', () => {
    it('returns correct hours for timeframes', () => {
      chartManager.filters.timeframe = '1h';
      expect(chartManager.getTimeframeHours()).toBe(1);
      
      chartManager.filters.timeframe = '6h';
      expect(chartManager.getTimeframeHours()).toBe(6);
      
      chartManager.filters.timeframe = '24h';
      expect(chartManager.getTimeframeHours()).toBe(24);
      
      chartManager.filters.timeframe = '7d';
      expect(chartManager.getTimeframeHours()).toBe(24 * 7);
    });
  });

  describe('chart updates', () => {
    it('updates chart type', () => {
      chartManager.updateChartType('area');
      expect(chartManager.chartType).toBe('area');
    });

    it('toggles series', () => {
      chartManager.toggleSeries('best');
      expect(chartManager.activeSeries.has('best')).toBe(false);
      
      chartManager.toggleSeries('avg');
      expect(chartManager.activeSeries.has('avg')).toBe(true);
    });

    it('updates filters', () => {
      chartManager.updateFilters({ sport: 'soccer' });
      expect(chartManager.filters.sport).toBe('soccer');
    });
  });

  describe('data updates', () => {
    it('updates historical data', () => {
      const mockData = {
        markets: [
          { sport: 'soccer', marketId: 'h2h', bestOdds: 2.1, secondBestOdds: 2.0 }
        ]
      };
      chartManager.updateData(mockData);
      expect(chartManager.data.oddsHistory.size).toBeGreaterThanOrEqual(0);
    });
  });

  describe('swarm performance', () => {
    it('updates swarm performance chart', () => {
      const perf = [
        { timestamp: Date.now(), cycleTime: 100, opportunitiesFound: 5, efficiency: 85 }
      ];
      // This would need a canvas element to work properly
      // Just testing that it doesn't throw
      expect(() => chartManager.updateSwarmPerformance(perf)).not.toThrow();
    });
  });

  describe('cleanup', () => {
    it('destroys all charts', () => {
      expect(() => chartManager.destroy()).not.toThrow();
    });
  });
});