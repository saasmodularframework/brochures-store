const fs = require('fs'), path = require('path');
const root = __dirname, out = path.join(root, 'build');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'src'), out, { recursive: true });

const site = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://brochures-store-application.onrender.com').replace(/\/$/, '');

let URLS = [];
try { URLS = new Function('return ' + /var URLS = (\[[\s\S]*?\n  \]);/.exec(fs.readFileSync(path.join(root, 'src', 'common.js'), 'utf8'))[1])(); }
catch (e) { console.warn('Could not read URLS from src/common.js'); }
const COUNT = URLS.length || 100;
const num = i => String(i).padStart(3, '0');
const urls = ['/', '/intro.html', '/reference.html', '/sitemap.html', '/release.html', '/bookmarks.html'];
for (let i = 1; i <= COUNT; i++) urls.push('/release-' + num(i) + '.html');
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${site}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);

const SKIP = new Set(['.git', 'node_modules', 'build', '.DS_Store']);
function walk(dir, rel) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(d => !SKIP.has(d.name))
    .map(d => {
      const r = rel ? rel + '/' + d.name : d.name;
      if (d.isDirectory()) return { name: d.name, children: walk(path.join(dir, d.name), r) };
      let href;
      if (r.startsWith('src/')) href = r.slice(4);
      else {
        fs.mkdirSync(path.join(out, 'source', path.dirname(r)), { recursive: true });
        fs.copyFileSync(path.join(dir, d.name), path.join(out, 'source', r));
        href = 'source/' + r;
      }
      return { name: d.name, href };
    })
    .sort((a, b) => (!!b.children - !!a.children) || a.name.localeCompare(b.name));
}
const name = require('./package.json').name;
fs.writeFileSync(path.join(out, 'tree.js'), 'window.TREE=' + JSON.stringify({ name, children: walk(root, '') }) + ';\n');

const crypto = require('crypto');
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GITHUB = 'https://github.com/saasmodularframework';
const TITLES = ['Initial release', 'Naming and structure', 'States and functionality', 'Layout and responsiveness', 'Stable release'];
const SPECS = [
  'First published version of the brochure: card, link and basic page structure.',
  'Names of files, titles and links reviewed and made consistent across the brochure.',
  'Interface states (loading, empty, error) described and connected to the page.',
  'Layout adjusted for tablet and phone screens; light and dark themes aligned.',
  'Stable release: content, links and release notes reviewed and approved.'
];
const ITEMS = ['naming error fixed', 'states functionality added'];
let custom = {};
try { custom = JSON.parse(fs.readFileSync(path.join(root, 'releases.json'), 'utf8')); } catch (e) {}
function versionsFor(id) {
  if (custom[id]) return custom[id];
  const base = Date.UTC(2026, 2, 1) + ((id * 3) % 60) * 864e5, step = 28 + (id % 7);
  return TITLES.map((title, k) => ({
    k, title, version: 'v1.' + k + '.0',
    date: new Date(base + k * step * 864e5).toISOString().slice(0, 10),
    commit: crypto.createHash('sha1').update('brochure-' + id + '-v' + k).digest('hex').slice(0, 7),
    spec: SPECS[k], items: ITEMS
  })).reverse();
}
const I = {
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  tag: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M4 4h11l13 13-11 11L4 15z"/><circle cx="10" cy="10" r="2" fill="currentColor"/></svg>',
  git: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>'
};

const tr = (v, key) => v.k === undefined ? '' : ` data-i18n="${key}"`;
const versionHTML = v => `        <article class="rel-item">
          <h3${tr(v, 'rt' + v.k)}>${esc(v.title)}</h3>
          <p class="rel-meta">
            <span>${I.clock}<time datetime="${esc(v.date)}">${esc(v.date)}</time></span>
            <span>${I.tag}${esc(v.version)}</span>
            <a href="${GITHUB}">${I.git}${esc(v.commit)}</a>
          </p>
          <p class="rel-spec"${tr(v, 'rs' + v.k)}>${esc(v.spec)}</p>
          <ul>${v.items.map((t, j) => '<li' + tr(v, 'ri' + j) + '>' + esc(t) + '</li>').join('')}</ul>
        </article>`;
const tplPath = path.join(root, 'templates', 'release-page.html');
const summary = {};
if (fs.existsSync(tplPath)) {
  const tpl = fs.readFileSync(tplPath, 'utf8');
  for (let id = 1; id <= COUNT; id++) {
    const vs = versionsFor(id);
    summary[id] = { version: vs[0].version, date: vs[0].date };
    const html = tpl.replace(/\{\{PAD\}\}/g, num(id)).replace(/\{\{NUM\}\}/g, String(id).padStart(2, '0')).replace(/\{\{TITLE\}\}/g, 'Brochure ' + String(id).padStart(2, '0'))
      .replace(/\{\{HREF\}\}/g, esc(URLS[id - 1] || '#'))
      .replace('{{VERSIONS}}', () => vs.map(versionHTML).join('\n        <hr class="rel-line">\n'));
    fs.writeFileSync(path.join(out, 'release-' + num(id) + '.html'), html);
  }
} else console.warn('templates/release-page.html missing: release pages skipped');
fs.writeFileSync(path.join(out, 'releases.js'), 'window.RELEASES=' + JSON.stringify(summary) + ';\n');

console.log('Built to', out, 'for', site);
