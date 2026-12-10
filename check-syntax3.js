const fs = require('fs');
const code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');
let depth = 0;
let inString = false;
let stringChar = '';
let line = 1;
let col = 1;
let changes = [];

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
    if (c === '{' || c === '(') { depth++; changes.push({pos: i, line, col, char: c, depth}); }
    else if (c === '}' || c === ')') { depth--; changes.push({pos: i, line, col, char: c, depth}); }
    if (depth < 0) {
      console.log('Negative depth at line', line, 'col', col);
      console.log(code.substring(Math.max(0,i-50), i+50));
      break;
    }
  }
}

// Print depth changes where depth > 0 at end of major sections
let prevDepth = 0;
for (const ch of changes) {
  if (ch.depth !== prevDepth) {
    console.log(`Line ${ch.line}, Col ${ch.col}: ${ch.char} -> depth ${ch.depth}`);
    prevDepth = ch.depth;
  }
}
console.log('Final depth:', depth);