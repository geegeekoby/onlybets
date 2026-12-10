const fs = require('fs');
let code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');

// Fix all occurrences of 5 braces to 4 braces after grid:{drawOnChartArea:false}
code = code.replace(/grid:{drawOnChartArea:false}}}}}\)/g, 'grid:{drawOnChartArea:false}}}}');
fs.writeFileSync('C:\\BETSONLY\\public\\app-standalone.js', code);
console.log('Fixed all');