// functions/api/index.ts
// Cloudflare Pages Function — replaces Supabase admin-auth edge function + direct table access

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Helper: run D1 query
  async function d1(query, ...params) {
    const result = await env.DB.prepare(query).bind(...params).run();
    return result;
  }

  // Helper: fetch all rows
  async function d1All(query, ...params) {
    const result = await env.DB.prepare(query).bind(...params).all();
    return result.results;
  }

  // JSON response
  function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {    // Route: GET /api/posts — public blog posts
    if (url.pathname === '/api/posts' && request.method === 'GET') {
      const posts = await d1All('SELECT * FROM blog_posts WHERE published=1 ORDER BY created_at DESC');
      return json({ posts: posts.map(p => ({ ...p, tags: p.tags ? JSON.parse(p.tags) : [] })) });
    }

    // Route: GET /api/posts/:slug — single post
    if (url.pathname.startsWith('/api/posts/') && request.method === 'GET') {
      const slug = url.pathname.replace('/api/posts/', '');
      const posts = await d1All('SELECT * FROM blog_posts WHERE slug=? AND published=1', slug);
      if (!posts.length) {
        return json({ error: 'Not found' }, 404);
      }
      return json({ post: { ...posts[0], tags: posts[0].tags ? JSON.parse(posts[0].tags) : [] } });
    }

    // Route: POST /api/signups — class signup form
    if (url.pathname === '/api/signups' && request.method === 'POST') {
      const body = await request.json();
      const {
        name, age, phone, level, class_type,
        schedule, studied_before, studied_duration,
        studied_methods, studied_methods_other,
        jlpt_taken, jlpt_level,
        exposure, why_japanese, why_japanese_other,
        goal, goal_other, study_hours,
        activities, quit_before, quit_reason, quit_reason_other,
        challenges, challenges_other,
        expectations, expectations_other,
        referral, referral_other,
        questions, notes
      } = body;

      await d1(
        `INSERT INTO class_signups (
          name, age, phone, level, class_type, schedule,
          studied_before, studied_duration, studied_methods, studied_methods_other,
          jlpt_taken, jlpt_level, exposure, why_japanese, why_japanese_other,
          goal, goal_other, study_hours, activities,
          quit_before, quit_reason, quit_reason_other,
          challenges, challenges_other, expectations, expectations_other,
          referral, referral_other, questions, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        name, age, phone, level, class_type,
        schedule ? JSON.stringify(schedule) : null,
        studied_before, studied_duration,
        studied_methods ? JSON.stringify(studied_methods) : null,
        studied_methods_other,
        jlpt_taken, jlpt_level,
        exposure ? JSON.stringify(exposure) : null,
        why_japanese ? JSON.stringify(why_japanese) : null,
        why_japanese_other,
        goal, goal_other, study_hours,
        activities ? JSON.stringify(activities) : null,
        quit_before,
        quit_reason ? JSON.stringify(quit_reason) : null,
        quit_reason_other,
        challenges ? JSON.stringify(challenges) : null,
        challenges_other,
        expectations ? JSON.stringify(expectations) : null,
        expectations_other,
        referral, referral_other, questions, notes
      );

      return json({ success: true });
    }

    return json({ error: 'Not found' }, 404);
  } catch (err) {
    return json({ error: err.message }, 500);
  }
}
