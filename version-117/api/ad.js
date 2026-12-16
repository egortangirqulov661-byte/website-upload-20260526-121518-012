import { readTargets, selectTarget } from '../lib/targets.js';

const HEADERS = {
  'cache-control': 'no-store',
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff'
};

export async function GET(request) {
  // An empty advertising response does not affect access to the original page.
  const agent = request?.headers?.get?.('user-agent') || '';
  if (/(?:^|[\s(;])(?:[a-z0-9_-]*(?:spider|crawler|bot)(?:-[a-z0-9_-]+)?|slurp|sogou\s+(?:web|inst|news|pic)\s+spider)(?=$|[\s/;),])/i.test(agent)) {
    return new Response(null, { status: 204, headers: HEADERS });
  }
  try {
    const urls = await readTargets();
    return new Response(JSON.stringify({ url: selectTarget(urls) }), { headers: HEADERS });
  } catch (error) {
    console.error('Ad target unavailable:', error.code || error.name);
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 503, headers: HEADERS });
  }
}
