// GET /api/posts/:slug — one published post
import { getPost } from '../../../server/blog.mjs';

export async function onRequestGet({ env, params }) {
  try {
    const post = await getPost(env, params.slug);
    return post ? Response.json({ post }) : Response.json({ error: 'Not found' }, { status: 404 });
  } catch {
    return Response.json({ error: 'Unavailable' }, { status: 500 });
  }
}
