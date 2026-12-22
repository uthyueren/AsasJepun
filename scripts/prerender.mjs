// Runs after `vite build`. Opens every page in both languages with the built app
// and saves the finished HTML, so Google sees the lessons and not an empty shell.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';
import { PAGES, SITE_URL, headHtml, htmlLang, localizePath, pageMeta, sitemapXml } from '../seo.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const bundle = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.js'));
if (bundle.length !== 1) throw new Error(`Expected one JS bundle, found ${bundle.length}`);
const code = readFileSync(join(dist, 'assets', bundle[0]), 'utf8');

async function render(route, lang) {
  const path = localizePath(route === 'home' ? '/' : '/' + route, lang);
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(e));
  const live = new JSDOM(template, { url: SITE_URL + path, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const { window } = live;
  window.lucide = { createIcons() {} };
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
    if (view.textContent.trim().length < 20) throw new Error(`Empty page: ${path}`);
    doc.getElementById('app-view').innerHTML = view.innerHTML;
  }
  const texts = window.document.querySelectorAll('[data-i18n]');
  const byKey = new Map([...texts].map(el => [el.dataset.i18n, el.textContent]));
  doc.querySelectorAll('[data-i18n]').forEach(el => {
    if (!el.closest('#app-view')) el.textContent = byKey.get(el.dataset.i18n);
  });
  doc.querySelectorAll('a[href^="/"]').forEach(a => a.setAttribute('href', localizePath(a.getAttribute('href'), lang)));
  doc.documentElement.lang = htmlLang(lang);
  doc.head.querySelectorAll('[data-seo]').forEach(el => el.remove());
  doc.head.querySelector('meta[name="viewport"]').insertAdjacentHTML('afterend', '\n    ' + headHtml(pageMeta(route, lang)));
  const html = out.serialize();
  live.window.close();
  out.window.close();
  return html;
}

const PRIVATE = ['admin', 'new-post'];
const jobs = [
  ...Object.keys(PAGES).flatMap(r => [[r, 'my'], [r, 'en']]),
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
console.log(`✓ ${jobs.length} pages pre-rendered for search engines`);
