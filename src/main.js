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