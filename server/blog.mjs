// Blog pages for Cloudflare Pages Functions: puts each post's text and SEO tags
// into the HTML so search engines can read it, and returns a real 404 if missing.
import { headHtml, langFromPath, localizePath, pageMeta } from '../seo.mjs';
import { renderMarkdown } from '../markdown.mjs';

const parse = v => {
  if (typeof v !== 'string' || !/^\s*[[{]/.test(v)) return v;
  try { return JSON.parse(v); } catch { return v; }
};
const both = v => (v && typeof v === 'object' ? v : { en: v || '', my: v || '' });

export const normalizePost = p => ({
  ...p,
  title: both(parse(p.title)),
  excerpt: both(parse(p.excerpt)),
  content: both(parse(p.content)),
  tags: parse(p.tags) || [],
  publishDate: p.publish_date,
  readingTime: p.reading_time,
});

export async function listPosts(env) {
  const { results } = await env.DB.prepare('SELECT * FROM blog_posts WHERE published=1 ORDER BY created_at DESC').all();
  return results.map(normalizePost);
}
export async function getPost(env, slug) {
  const row = await env.DB.prepare('SELECT * FROM blog_posts WHERE slug=? AND published=1').bind(slug).first();
  return row ? normalizePost(row) : null;
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (field, lang) => field[lang] || field.en || field.my || '';

async function withContent(context, status, asset, meta, body) {
  const page = await context.env.ASSETS.fetch(new URL(asset, context.request.url));
  let head = false;
  const rewritten = new HTMLRewriter()
    .on('head [data-seo]', { element: el => el.remove() })
    .on('head', { element: el => { if (!head) { head = true; el.append(headHtml(meta), { html: true }); } } })
    .on('#app-view', { element: el => el.setInnerContent(body, { html: true }) })
    .transform(new Response(page.body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  return new Response(rewritten.body, { status, headers: rewritten.headers });
}

export async function blogIndex(context) {
  const lang = langFromPath(new URL(context.request.url).pathname);
  const posts = await listPosts(context.env).catch(() => []);
  if (!posts.length) return context.env.ASSETS.fetch(context.request);
  const meta = pageMeta('blog', lang);
  const body = `<div class="page-header"><h1>${lang === 'en' ? 'Blog &amp; Culture' : 'Blog &amp; Budaya'}</h1></div><div class="blog-culture-grid">` + posts.map(p =>
    `<div class="blog-culture-card"><div class="blog-card-body"><h3><a href="${esc(localizePath('/blog/' + encodeURIComponent(p.slug), lang))}">${esc(pick(p.title, lang))}</a></h3><p>${esc(pick(p.excerpt, lang))}</p></div></div>`).join('') + '</div>';
  return withContent(context, 200, localizePath('/blog', lang), meta, body);
}

export async function blogPost(context) {
  const lang = langFromPath(new URL(context.request.url).pathname);
  const shell = localizePath('/blog', lang);
  let post;
  try {
    post = await getPost(context.env, context.params.slug);
  } catch {
    return new Response('Temporarily unavailable', { status: 503 });
  }
  if (!post) {
    const page = await context.env.ASSETS.fetch(new URL('/404', context.request.url));
    return new Response(page.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  const title = pick(post.title, lang);
  const meta = pageMeta(`blog/${encodeURIComponent(post.slug)}`, lang, {
    title, excerpt: pick(post.excerpt, lang), author: post.author, publishDate: post.publish_date, updatedAt: post.updated_at,
  });
  const body = `<div class="article-header"><h1 class="article-title">${esc(title)}</h1></div><div class="article-content">${renderMarkdown(pick(post.content, lang))}</div>`;
  return withContent(context, 200, shell, meta, body);
}
