// Builds index.html (the whole game in one file) from src/. Usage: node build.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const code = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  .map(f => `/* ################ src/${f} ################ */\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const out = fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('/* @@GAME@@ */', () => code);
new Function(code);                                  // refuse to build a file with a syntax error
fs.writeFileSync(path.join(__dirname, 'index.html'), out);
console.log('built index.html,', out.split('\n').length, 'lines');
