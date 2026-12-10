const fs = require('fs');
let code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');

// Fix the renderLiveEvents - replace m.name with m.marketName
code = code.replace('live-market-name">${m.name}', 'live-market-name">${m.marketName}');

// Fix s.odds to s.baseOdds in live selections
code = code.replace('data-odds="${s.odds}"', 'data-odds="${s.baseOdds}"');

// Fix s.trend to empty string
code = code.replace('live-selection-odds ${s.trend}', 'live-selection-odds ');

// Fix selection odds format
code = code.replace('${this.formatOdds(s.odds)}', '${this.formatOdds(s.baseOdds)}');

fs.writeFileSync('C:\\BETSONLY\\public\\app-standalone.js', code);
console.log('Fixed live view');