// functions/api/admin.ts
// Cloudflare Pages Function — handles /api/admin routes

import { FEEDBACK_TABLE } from '../../server/feedback.mjs';

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (url.pathname !== '/api/admin') {
    return new Response('Not found', { status: 404 });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  async function d1All(query, ...params) {
    const result = await env.DB.prepare(query).bind(...params).all();
    return result.results;
  }

  function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  function getSession(request) {
    const cookie = request.headers.get('Cookie') || '';
    const match = cookie.match(/admin_session=([^;]+)/);
    return match ? match[1] : null;
  }

  // Web Crypto API helpers for password hashing (SHA-256)
  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function verifyPassword(password, hash) {
    const passwordHash = await hashPassword(password);
    return passwordHash === hash;
  }

  // Sessions are signed with the stored password hash, so they cannot be made up,
  // they expire, and changing the password signs everyone out.
  const SESSION_SECONDS = 60 * 60 * 24;

  async function sessionKey(secret) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  }

  async function createSession(secret) {
    const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
    const signature = await crypto.subtle.sign('HMAC', await sessionKey(secret), new TextEncoder().encode(expires));
    return expires + '.' + [...new Uint8Array(signature)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function isValidSession(token, secret) {
    const match = /^(\d{1,12})\.([0-9a-f]{64})$/.exec(token || '');
    if (!match || Number(match[1]) < Date.now() / 1000) return false;
    const signature = Uint8Array.from(match[2].match(/../g), h => parseInt(h, 16));
    return crypto.subtle.verify('HMAC', await sessionKey(secret), signature, new TextEncoder().encode(match[1]));
  }

  // Titles, excerpts and content hold both languages, stored as JSON text
  const toText = v => (v && typeof v === 'object' ? JSON.stringify(v) : v ?? null);

  try {
    const body = await request.json();
    const { action, password, ...data } = body;

    const rows = await d1All('SELECT password_hash FROM admin_users LIMIT 1');
    const stored = rows[0]?.password_hash;
    if (!stored) {
      return json({ error: 'Unauthorized' }, 401);
    }

    // Login action
    if (!action || action === 'login') {
      const passwordMatch = await verifyPassword(password, stored);
      if (!passwordMatch) {
        return json({ error: 'Unauthorized' }, 401);
      }
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Set-Cookie': `admin_session=${await createSession(stored)}; Path=/; HttpOnly; SameSite=Strict${url.protocol === 'https:' ? '; Secure' : ''}` },
      });
    }

    // All other actions require session
    if (!(await isValidSession(getSession(request), stored))) {
      return json({ error: 'Unauthorized' }, 401);
    }

    switch (action) {
      case 'get_posts': {
        const posts = await d1All('SELECT * FROM blog_posts ORDER BY created_at DESC');
        function tryParse(val) {
          if (typeof val !== 'string') return val;
          try { return JSON.parse(val); } catch { return val; }
        }
        return json({ posts: posts.map(p => ({
          ...p,
          title: tryParse(p.title),
          excerpt: tryParse(p.excerpt),
          content: tryParse(p.content),
          tags: p.tags ? tryParse(p.tags) : [],
          publishDate: p.publish_date,
          readingTime: p.reading_time,
          published: Boolean(p.published),
          status: p.published ? 'published' : 'draft'
        })) });
      }
      case 'upsert_post': {
        const { postData } = data;
        const now = new Date().toISOString();
        const publishDate = postData.publishDate || postData.publish_date || now.split('T')[0];
        const readingTime = postData.readingTime || postData.reading_time || 5;
        const published = postData.status
          ? (postData.status === 'published' ? 1 : 0)
          : (postData.published === undefined || postData.published ? 1 : 0);
        if (postData.id) {
          const result = await env.DB.prepare(
            `UPDATE blog_posts SET slug=?, title=?, excerpt=?, content=?, author=?, tags=?, publish_date=?, reading_time=?, published=?, updated_at=? WHERE id=?`
          ).bind(
            postData.slug, toText(postData.title), toText(postData.excerpt), toText(postData.content),
            postData.author || 'Admin',
            postData.tags ? JSON.stringify(postData.tags) : null,
            publishDate, readingTime, published,
            now, postData.id
          ).run();
          return json({ success: true });
        } else {
          const id = crypto.randomUUID();
          await env.DB.prepare(
            `INSERT INTO blog_posts (id, slug, title, excerpt, content, author, tags, publish_date, reading_time, published, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            id, postData.slug, toText(postData.title), toText(postData.excerpt), toText(postData.content),
            postData.author || 'Admin',
            postData.tags ? JSON.stringify(postData.tags) : null,
            publishDate, readingTime, published,
            now, now
          ).run();
          return json({ success: true, post: { id, ...postData } });
        }
      }
      case 'delete_post': {
        await env.DB.prepare('DELETE FROM blog_posts WHERE id=?').bind(data.id).run();
        return json({ success: true });
      }
      case 'toggle_publish': {
        const { id, published } = data;
        await env.DB.prepare('UPDATE blog_posts SET published=?, updated_at=? WHERE id=?').bind(published ? 1 : 0, new Date().toISOString(), id).run();
        return json({ success: true });
      }
      case 'get_signups': {
        const signups = await d1All('SELECT * FROM class_signups ORDER BY created_at DESC');
        return json({ signups });
      }
      case 'delete_signup': {
        await env.DB.prepare('DELETE FROM class_signups WHERE id=?').bind(data.id).run();
        return json({ success: true });
      }
      case 'get_feedback': {
        await env.DB.prepare(FEEDBACK_TABLE).run();
        return json({ feedback: await d1All('SELECT * FROM class_feedback ORDER BY created_at DESC') });
      }
      case 'delete_feedback': {
        await env.DB.prepare('DELETE FROM class_feedback WHERE id=?').bind(data.id).run();
        return json({ success: true });
      }
      default:
        return json({ error: 'Unknown action' }, 400);
    }
  } catch (err) {
    return json({ error: err.message }, 500);
  }
}
