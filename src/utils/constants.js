// ==========================================================================
// BETSONLY - Constants
// ==========================================================================

export const STORAGE_KEYS = {
  PREFERENCES: 'bets-only-preferences',
  BET_SLIP: 'bets-only-bet-slip',
  SWARM_CONFIG: 'bets-only-swarm-config',
  ODDS_CACHE: 'bets-only-odds-cache'
};

export const BOOKMAKERS = [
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

export const SPORTS = [
  { id: 'soccer', name: 'Soccer', icon: '⚽', leagues: ['A-League', 'Premier League', 'Champions League', 'La Liga', 'Bundesliga', 'Serie A', 'Ligue 1', 'World Cup', 'Euros'] },
  { id: 'afl', name: 'AFL', icon: '🏈', leagues: ['AFL', 'AFLW', 'VFL', 'SANFL', 'WAFL'] },
  { id: 'rugby-league', name: 'Rugby League', icon: '🏉', leagues: ['NRL', 'Super League', 'State of Origin', 'World Cup'] },
  { id: 'rugby-union', name: 'Rugby Union', icon: '🏉', leagues: ['Super Rugby', 'Wallabies', 'All Blacks', 'Springboks', 'World Cup', 'Six Nations', 'Rugby Championship'] },
  { id: 'basketball', name: 'Basketball', icon: '🏀', leagues: ['NBA', 'NBL', 'WNBL', 'EuroLeague', 'NCAA', 'FIBA World Cup'] },
  { id: 'tennis', name: 'Tennis', icon: '🎾', leagues: ['ATP', 'WTA', 'Grand Slams', 'Davis Cup', 'Billie Jean King Cup'] },
  { id: 'cricket', name: 'Cricket', icon: '🏏', leagues: ['Big Bash', 'IPL', 'The Hundred', 'Test Cricket', 'ODI', 'T20 World Cup'] },
  { id: 'racing', name: 'Racing', icon: '🏇', leagues: ['Thoroughbred', 'Harness', 'Greyhounds', 'Melbourne Cup', 'Cox Plate', 'Golden Slipper'] },
  { id: 'golf', name: 'Golf', icon: '⛳', leagues: ['PGA Tour', 'European Tour', 'LPGA', 'Majors', 'LIV Golf'] },
  { id: 'boxing', name: 'Boxing', icon: '🥊', leagues: ['Heavyweight', 'Lightweight', 'Welterweight', 'Title Fights'] },
  { id: 'mma', name: 'MMA/UFC', icon: '🥋', leagues: ['UFC', 'Bellator', 'PFL', 'ONE Championship'] },
  { id: 'american-football', name: 'American Football', icon: '🏈', leagues: ['NFL', 'NCAA', 'Super Bowl'] },
  { id: 'baseball', name: 'Baseball', icon: '⚾', leagues: ['MLB', 'NPB', 'KBO', 'World Series'] },
  { id: 'hockey', name: 'Ice Hockey', icon: '🏒', leagues: ['NHL', 'KHL', 'SHL', 'World Championship', 'Stanley Cup'] },
  { id: 'esports', name: 'Esports', icon: '🎮', leagues: ['LoL', 'CS2', 'Dota 2', 'Valorant', 'Overwatch 2'] }
];

export const MARKET_TYPES = [
  // Match markets
  { id: 'head_to_head', name: 'Head to Head', category: 'match', description: 'Winner of the match (including draw)' },
  { id: 'match_winner', name: 'Match Winner', category: 'match', description: 'Winner of the match' },
  { id: 'double_chance', name: 'Double Chance', category: 'match', description: 'Two of three outcomes' },
  { id: 'draw_no_bet', name: 'Draw No Bet', category: 'match', description: 'Stake returned on draw' },
  { id: 'half_time_full_time', name: 'Half Time / Full Time', category: 'match', description: 'Result at both half and full time' },
  { id: 'correct_score', name: 'Correct Score', category: 'match', description: 'Exact final score' },
  { id: 'first_half_result', name: 'First Half Result', category: 'match', description: 'Result at half time' },
  
  // Line/Spread markets
  { id: 'line', name: 'Line / Spread', category: 'spread', description: 'Handicap betting' },
  { id: 'asian_handicap', name: 'Asian Handicap', category: 'spread', description: 'Asian handicap lines' },
  { id: 'alternative_lines', name: 'Alternative Lines', category: 'spread', description: 'Different handicap options' },
  
  // Totals markets
  { id: 'total', name: 'Total Points/Goals', category: 'totals', description: 'Over/Under total' },
  { id: 'team_total', name: 'Team Total', category: 'totals', description: 'Individual team total' },
  { id: 'first_half_total', name: 'First Half Total', category: 'totals', description: 'First half total' },
  { id: 'alternative_totals', name: 'Alternative Totals', category: 'totals', description: 'Different total lines' },
  
  // Margin markets
  { id: 'winning_margin', name: 'Winning Margin', category: 'margin', description: 'Exact winning margin' },
  { id: 'margin_betting', name: 'Margin Betting', category: 'margin', description: 'Margin ranges' },
  
  // Player props
  { id: 'first_tryscorer', name: 'First Try Scorer', category: 'player', description: 'First player to score a try' },
  { id: 'anytime_tryscorer', name: 'Anytime Try Scorer', category: 'player', description: 'Player to score at any time' },
  { id: 'last_tryscorer', name: 'Last Try Scorer', category: 'player', description: 'Last player to score a try' },
  { id: 'player_points', name: 'Player Points', category: 'player', description: 'Total points by player' },
  { id: 'player_rebounds', name: 'Player Rebounds', category: 'player', description: 'Total rebounds by player' },
  { id: 'player_assists', name: 'Player Assists', category: 'player', description: 'Total assists by player' },
  { id: 'player_goals', name: 'Player Goals', category: 'player', description: 'Goals scored by player' },
  { id: 'player_shots', name: 'Player Shots', category: 'player', description: 'Shots by player' },
  { id: 'player_tackles', name: 'Player Tackles', category: 'player', description: 'Tackles by player' },
  { id: 'player_disposals', name: 'Player Disposals', category: 'player', description: 'Disposals (AFL)' },
  { id: 'player_meters', name: 'Player Run Metres', category: 'player', description: 'Running metres (NRL)' },
  { id: 'first_goalscorer', name: 'First Goalscorer', category: 'player', description: 'First player to score' },
  { id: 'anytime_goalscorer', name: 'Anytime Goalscorer', category: 'player', description: 'Player to score anytime' },
  { id: 'player_cards', name: 'Player Cards', category: 'player', description: 'Yellow/Red cards' },
  { id: 'player_centuries', name: 'Player Century', category: 'player', description: 'Player to score 100 (Cricket)' },
  { id: 'player_wickets', name: 'Player Wickets', category: 'player', description: 'Wickets taken by player' },
  
  // Exotic markets
  { id: 'exacta', name: 'Exacta', category: 'exotic', description: 'First two in exact order' },
  { id: 'quinella', name: 'Quinella', category: 'exotic', description: 'First two in any order' },
  { id: 'trifecta', name: 'Trifecta', category: 'exotic', description: 'First three in exact order' },
  { id: 'first4', name: 'First 4', category: 'exotic', description: 'First four in exact order' },
  { id: 'same_game_multi', name: 'Same Game Multi', category: 'exotic', description: 'Multiple selections from one game' },
  { id: 'multi', name: 'Multi Bet', category: 'exotic', description: 'Multiple events combined' },
  { id: 'boxed_trifecta', name: 'Boxed Trifecta', category: 'exotic', description: 'First three any order' },
  { id: 'boxed_first4', name: 'Boxed First 4', category: 'exotic', description: 'First four any order' },
  { id: 'flexi_bet', name: 'Flexi Bet', category: 'exotic', description: 'Percentage of full unit' },
  
  // Futures
  { id: 'premiership_winner', name: 'Premiership Winner', category: 'futures', description: 'Season champion' },
  { id: 'top_4', name: 'Top 4 Finish', category: 'futures', description: 'Finish in top 4' },
  { id: 'top_8', name: 'Top 8 Finish', category: 'futures', description: 'Finish in top 8' },
  { id: 'wooden_spoon', name: 'Wooden Spoon', category: 'futures', description: 'Finish last' },
  { id: 'brownlow_medal', name: 'Brownlow Medal', category: 'futures', description: 'AFL best and fairest' },
  { id: 'dally_m_medal', name: 'Dally M Medal', category: 'futures', description: 'NRL player of the year' },
  { id: 'coleman_medal', name: 'Coleman Medal', category: 'futures', description: 'AFL leading goalkicker' },
  { id: 'top_tryscorer', name: 'Top Try Scorer', category: 'futures', description: 'Season leading try scorer' },
  { id: 'mvps', name: 'MVP Awards', category: 'futures', description: 'League MVP' },
  { id: 'grand_final_winner', name: 'Grand Final Winner', category: 'futures', description: 'Grand final winner' },
  { id: 'origin_winner', name: 'State of Origin Winner', category: 'futures', description: 'Origin series winner' },
  
  // Racing
  { id: 'win', name: 'Win', category: 'racing', description: 'Horse to win' },
  { id: 'place', name: 'Place', category: 'racing', description: 'Horse to place (top 3)' },
  { id: 'each_way', name: 'Each Way', category: 'racing', description: 'Win + Place combined' },
  { id: 'win_place', name: 'Win/Place', category: 'racing', description: 'Separate win and place' }
];

export const ODDS_FORMATS = {
  decimal: { name: 'Decimal', example: '2.50', convert: (prob) => 1 / prob },
  american: { name: 'American', example: '+150', convert: (prob) => prob >= 0.5 ? -100 * prob / (1 - prob) : 100 * (1 - prob) / prob },
  fractional: { name: 'Fractional', example: '3/2', convert: (prob) => { const frac = (1 - prob) / prob; return `${Math.round(frac * 10) / 10}/1`; } }
};

export const SWARM_STRATEGIES = {
  'best-price': { name: 'Best Price', description: 'Route to single highest odds', icon: '🎯' },
  'arbitrage': { name: 'Arbitrage', description: 'Find risk-free profit opportunities', icon: '⚖️' },
  'value-betting': { name: 'Value Betting', description: 'Identify positive EV selections', icon: '💎' },
  'multi-book': { name: 'Multi-Book', description: 'Split stake across bookmakers', icon: '📚' }
};

export const REFRESH_INTERVALS = {
  live: 5000,      // 5 seconds for live
  pre_match: 30000, // 30 seconds for pre-match
  futures: 300000   // 5 minutes for futures
};