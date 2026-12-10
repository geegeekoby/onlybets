const fs = require('fs');
const code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');
let depth = 0;
let inString = false;
let stringChar = '';
let line = 1;
let col = 1;
let lastPos = {line: 1, col: 1};
for (let i = 0; i < code.length; i++) {
  const c = code[i];
  if (c === '\n') { line++; col = 1; }
  else { col++; }
  
  if (!inString && (c === '"' || c === "'" || c === '`')) {
    inString = true;
    stringChar = c;
  } else if (inString && c === stringChar && code[i-1] !== '\\') {
    inString = false;
  } else if (!inString) {
    if (c === '{') { depth++; lastPos = {line, col}; }
    else if (c === '}') { depth--; lastPos = {line, col}; }
    else if (c === '(') { depth++; lastPos = {line, col}; }
    else if (c === ')') { depth--; lastPos = {line, col}; }
    if (depth < 0) {
      console.log('Negative depth at line', line, 'col', col);
      console.log(code.substring(Math.max(0,i-50), i+50));
      break;
    }
  }
}
console.log('Final depth:', depth);
console.log('Last change at line:', lastPos.line, 'col:', lastPos.col);