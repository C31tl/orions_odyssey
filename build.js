// Builds index.html (the whole game in one file) from src/. Usage: node build.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const code = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  .map(f => `/* ################ src/${f} ################ */\n` + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const page = fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('/* @@GAME@@ */', () => code);
// every build carries a stamp of its own contents, so an open game can tell when the site has a newer one
const build = require('crypto').createHash('sha1').update(page).digest('hex').slice(0, 12), version = /const GAME_VERSION = '([\d.]+)'/.exec(code)[1];
const out = page.replace('@@BUILD@@', build);
new Function(code);                                  // refuse to build a file with a syntax error
// two top-level functions with one name silently replace each other, so refuse that too
const names = [...code.matchAll(/^(?:async )?function ([\w$]+)/gm)].map(m => m[1]);
const twice = names.filter((n, i) => names.indexOf(n) !== i);
if (twice.length) throw new Error('function declared twice: ' + twice.join(', '));
fs.writeFileSync(path.join(__dirname, 'index.html'), out);
fs.writeFileSync(path.join(__dirname, 'version.json'), JSON.stringify({ version, build }) + '\n');
console.log('built index.html,', out.split('\n').length, 'lines');

/* node build.js --itch also writes itch/index.html: the same game without the app page, the dev menu or the update check */
if (process.argv.includes('--itch')) {
  const cut = code.replace(/\/\*@site\*\/[\s\S]*?\/\*@end\*\//g, '').replace(/\/\*@itch ([\s\S]*?)\*\//g, '$1'); new Function(cut);
  const shell = fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('/* @@GAME@@ */', () => cut).replace('@@BUILD@@', build);
  const to = process.argv[process.argv.indexOf('--itch') + 1] || path.join(__dirname, 'itch.html'); fs.writeFileSync(to, shell); console.log('built', to);
}
