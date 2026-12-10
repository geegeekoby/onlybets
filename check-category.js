const fs = require('fs');
let code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');
const idx = code.indexOf("x:{type:'category'");
console.log('Found at:', idx);
if (idx > 0) console.log(code.substring(idx, idx+100));