// ==========================================================================
// ONLYBETS - Main Entry Point
// ==========================================================================

import './styles/main.css';
import { App } from './app.js';
import { OddsService } from './services/odds-service.js';
import { SwarmRouter } from './services/swarm-router.js';
import { ChartManager } from './charts/chart-manager.js';
import { UIComponents } from './components/ui-components.js';

// Initialize services
const oddsService = new OddsService();
const swarmRouter = new SwarmRouter(oddsService);
const chartManager = new ChartManager();
const ui = new UIComponents();

// Initialize app
const app = new App({
  oddsService,
  swarmRouter,
  chartManager,
  ui
});

// Global initialization
async function initializeApp() {
  try {
    // Initialize services
    const bookmakers = [
      { id: 'tab', name: 'TAB', color: '#0066cc', logo: '🏛️', api: 'https://api.tab.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
      { id: 'sportsbet', name: 'Sportsbet', color: '#e60012', logo: '🏃', api: 'https://api.sportsbet.com.au', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer', 'anytime_tryscorer', 'player_props'] },
      { id: 'ladbrokes', name: 'Ladbrokes', color: '#ff6600', logo: '🎯', api: 'https://api.ladbrokes.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'same_game_multi'] },
      { id: 'neds', name: 'Neds', color: '#00a651', logo: '🏇', api: 'https://api.neds.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4', 'multi'] },
      { id: 'bet365', name: 'bet365', color: '#0073b7', logo: '🌐', api: 'https://api.bet365.com', markets: ['match_result', 'both_teams_to_score', 'over_under', 'asian_handicap', 'correct_score', 'first_goalscorer', 'player_shots', 'player_cards'] },
      { id: 'unibet', name: 'Unibet', color: '#00b3e6', logo: '🎲', api: 'https://api.unibet.com', markets: ['match_winner', 'handicap', 'totals', 'half_time_full_time', 'draw_no_bet', 'double_chance'] },
      { id: 'pointsbet', name: 'PointsBet', color: '#6c2dc7', logo: '📊', api: 'https://api.pointsbet.com', markets: ['spread', 'total', 'moneyline', 'player_points', 'player_rebounds', 'player_assists'] },
      { id: 'bluebet', name: 'BlueBet', color: '#0033a0', logo: '🔷', api: 'https://api.bluebet.com.au', markets: ['win', 'place', 'exacta', 'quinella', 'trifecta', 'first4'] },
      { id: 'playup', name: 'PlayUp', color: '#00c851', logo: '📱', api: 'https://api.playup.com', markets: ['head_to_head', 'line', 'total', 'margin', 'first_tryscorer'] },
      { id: 'betfair', name: 'Betfair Exchange', color: '#ffd200', logo: '🔄', api: 'https://api.betfair.com', markets: ['back', 'lay', 'exchange'] }
    ];

    await oddsService.initialize(bookmakers);
    swarmRouter.initialize();
    chartManager.initialize();

    // Initialize app
    await app.init();

    // Register service worker
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered');
      } catch (err) {
        console.warn('Service Worker registration failed:', err);
      }
    }

    // Expose for debugging
    window.ONLYBETS = {
      app,
      oddsService,
      swarmRouter,
      chartManager,
      ui
    };

    console.log('OnlyBets v2.0 initialized successfully');
  } catch (error) {
    console.error('Failed to initialize OnlyBets:', error);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Export for testing
export { App, OddsService, SwarmRouter, ChartManager, UIComponents };