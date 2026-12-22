// Runs after `vite build`. Opens every page in both languages with the built app
// and saves the finished HTML, so Google sees the lessons and not an empty shell.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';
import { PAGES, UNLISTED, SITE_URL, headHtml, htmlLang, localizePath, pageMeta, sitemapXml } from '../seo.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const bundle = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.js'));
if (bundle.length !== 1) throw new Error(`Expected one JS bundle, found ${bundle.length}`);
const code = readFileSync(join(dist, 'assets', bundle[0]), 'utf8');

let seen = '';

async function render(route, lang) {
  const path = localizePath(route === 'home' ? '/' : '/' + route, lang);
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(e));
  const live = new JSDOM(template, { url: SITE_URL + path, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const { window } = live;
  window.fetch = () => Promise.reject(new Error('offline'));
  window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  window.Element.prototype.scrollIntoView = () => {};
  window.eval(code);
  await new Promise(r => setTimeout(r, 50));
  if (errors.length) throw errors[0];

  // Copy only the finished text into a clean page, so the app can start up normally
  const out = new JSDOM(template);
  const doc = out.window.document;
  const view = window.document.getElementById('app-view');
  if (!PRIVATE.includes(route)) {
    const missing = view.querySelector('i[data-lucide]');
    if (missing) throw new Error(`Add the icon "${missing.dataset.lucide}" to icons.mjs (${path})`);
    if (view.textContent.trim().length < 20) throw new Error(`Empty page: ${path}`);
    doc.getElementById('app-view').innerHTML = view.innerHTML;
  }
  const texts = window.document.querySelectorAll('[data-i18n]');
  const byKey = new Map([...texts].map(el => [el.dataset.i18n, el.textContent]));
  doc.querySelectorAll('[data-i18n]').forEach(el => {
    if (!el.closest('#app-view')) el.textContent = byKey.get(el.dataset.i18n);
  });
  const hints = [...window.document.querySelectorAll('[data-i18n-placeholder]')];
  doc.querySelectorAll('[data-i18n-placeholder]').forEach((el, i) => el.setAttribute('placeholder', hints[i].placeholder));
  doc.querySelectorAll('a[href^="/"]').forEach(a => a.setAttribute('href', localizePath(a.getAttribute('href'), lang)));
  doc.documentElement.lang = htmlLang(lang);
  doc.head.querySelectorAll('[data-seo]').forEach(el => el.remove());
  doc.head.querySelector('meta[name="viewport"]').insertAdjacentHTML('afterend', '\n    ' + headHtml(pageMeta(route, lang)));
  seen += doc.body.textContent;
  const html = out.serialize();
  live.window.close();
  out.window.close();
  return html;
}

const PRIVATE = ['admin', 'new-post'];
const jobs = [
  ...Object.keys({ ...PAGES, ...UNLISTED }).flatMap(r => [[r, 'my'], [r, 'en']]),
  ...PRIVATE.map(r => [r, 'my']),
  ['404', 'my'],
];
for (const [route, lang] of jobs) {
  const file = join(dist, route === 'home' ? (lang === 'en' ? 'en.html' : 'index.html') : localizePath('/' + route, lang) + '.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await render(route, lang));
}
writeFileSync(join(dist, 'sitemap.xml'), sitemapXml(Object.keys(PAGES).map(route => ({ route }))));
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Characters the hosted Japanese font does not have still show, in the device's own font
const known = new Set(readFileSync(join(dist, '..', 'scripts', 'font-kanji.txt'), 'utf8'));
const unknown = [...new Set(seen.match(/\p{Script=Han}/gu))].filter(c => !known.has(c) && c !== '々');
if (unknown.length) console.warn(`! Run scripts/build-fonts.py to add: ${unknown.join('')}`);
console.log(`✓ ${jobs.length} pages pre-rendered for search engines`);
