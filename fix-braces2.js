const fs = require('fs');
let code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');

// Fix all occurrences - need 5 braces after grid:{drawOnChartArea:false}
code = code.replace(/grid:{drawOnChartArea:false}}}}}\)\);/g, 'grid:{drawOnChartArea:false}}}}})});');
fs.writeFileSync('C:\\BETSONLY\\public\\app-standalone.js', code);
console.log('Fixed all to 5 braces');