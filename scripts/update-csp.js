// Updates the sha256 hashes of the React preview frame's inline scripts in the Content-Security-Policy of
// src/index.html. Run it (npm run csp) after changing FRAME_IMPORT_MAP or FRAME_BOOT in src/react-preview.js. (The Angular preview frame, angular-frame.html, has its own policy.)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
function frameHashes() {
  const ctx = { window: { addEventListener() {} } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src', 'data', 'component-checks.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src', 'react-preview.js'), 'utf8'), ctx);
  return ctx.window.ReactPreview.FRAME_SCRIPTS.map(s => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`);
}
module.exports = { frameHashes };

if (require.main === module) {
  const file = path.join(root, 'src', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const updated = html.replace(/(script-src [^;]*?blob:)((?: 'sha256-[^']+')*)/, (_, head) => head + ' ' + frameHashes().join(' '));
  if (updated === html) console.log('CSP already up to date');
  else { fs.writeFileSync(file, updated); console.log('CSP hashes updated'); }
}
