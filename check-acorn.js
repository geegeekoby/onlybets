const fs = require('fs');
const acorn = require('acorn');

const code = fs.readFileSync('C:\\BETSONLY\\public\\app-standalone.js', 'utf8');

try {
  acorn.parse(code, {
    ecmaVersion: 2020,
    sourceType: 'script',
    allowReturnOutsideFunction: true,
    allowImportExportEverywhere: true
  });
  console.log('Parse successful!');
} catch (e) {
  console.log('Parse error:', e.message);
  console.log('Location:', e.loc);
  console.log('Position:', e.pos);
  // Show context around error
  const start = Math.max(0, e.pos - 100);
  const end = Math.min(code.length, e.pos + 100);
  console.log('Context:', code.substring(start, end));
}