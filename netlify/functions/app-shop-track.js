// Webb Digital App Shop — lightweight click tracking.
// POST JSON: { action: 'reserve_click'|'reserve_submit'|'demo_click', slug, ts, ... }
// Returns 204 instantly. Logs to Netlify function console so Des can see the
// stream in `netlify logs:function app-shop-track`. No storage yet — Supabase
// integration will land later once Des picks the project / table (see
// HANDOVER). Accepts sendBeacon payloads (plain JSON Blob) and plain POST.
// Called fire-and-forget from /app-shop/index.html.

function parseBody(event) {
  const raw = event.body || '';
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { Allow: 'POST' }, body: '' };
  }
  const d = parseBody(event);
  const action = String(d.action || '').trim().slice(0, 40);
  const slug = String(d.slug || '').trim().slice(0, 80);
  const ready = d.ready === true;
  const ts = Number(d.ts) || Date.now();

  // ALLOWLIST the actions so we don't log arbitrary spam.
  const ALLOWED = new Set(['reserve_click', 'reserve_submit', 'demo_click']);
  if (!ALLOWED.has(action) || !slug) {
    return { statusCode: 204, headers: {}, body: '' };
  }

  // Only safe, aggregatable fields in the log line. Never log personal details.
  console.log('[app-shop-track]', JSON.stringify({ action, slug, ready, ts }));

  return { statusCode: 204, headers: {}, body: '' };
};
