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