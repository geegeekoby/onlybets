const fs = require('fs');
const code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');
let depth = 0;
let inString = false;
let stringChar = '';
for (let i = 0; i < code.length; i++) {
  const c = code[i];
  if (!inString && (c === '"' || c === "'" || c === '`')) {
    inString = true;
    stringChar = c;
  } else if (inString && c === stringChar && code[i-1] !== '\\') {
    inString = false;
  } else if (!inString) {
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    if (depth < 0) {
      console.log('Negative depth at', i, code.substring(Math.max(0,i-50), i+50));
      break;
    }
  }
}
console.log('Final depth:', depth);