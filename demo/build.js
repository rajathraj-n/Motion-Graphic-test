// Builds demo/racknap-easy-demo.html: the motion demo with the dashboard embedded (single file).
const fs = require('fs'), path = require('path');
const dir = __dirname;
const dash = fs.readFileSync(path.join(dir, 'dashboard.html'), 'utf8');
const tpl = fs.readFileSync(path.join(dir, 'src', 'template.html'), 'utf8');
const json = JSON.stringify(dash).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
fs.writeFileSync(path.join(dir, 'racknap-easy-demo.html'), tpl.replace('__DASHBOARD_JSON__', () => json));
console.log('built racknap-easy-demo.html');
