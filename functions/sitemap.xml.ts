// Page list plus every published blog post, so new posts reach Google by themselves
import { PAGES, sitemapXml } from '../seo.mjs';
import { listPosts } from '../server/blog.mjs';

export async function onRequestGet({ env }) {
  const posts = await listPosts(env).catch(() => []);
  const entries = [
    ...Object.keys(PAGES).map(route => ({ route })),
    ...posts.map(p => ({ route: `blog/${encodeURIComponent(p.slug)}`, lastmod: (p.updated_at || p.publish_date || '').slice(0, 10) })),
  ];
  return new Response(sitemapXml(entries), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
