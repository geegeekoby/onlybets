const fs = require('fs');
let code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');

// Simple replace: 4 braces to 5 braces (add one more)
code = code.replace('drawOnChartArea:false}}}}', 'drawOnChartArea:false}}}}');
fs.writeFileSync('C:\\BETSONLY\\public\\app-standalone.js', code);
console.log('Fixed');