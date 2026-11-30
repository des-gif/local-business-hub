// Webb Digital App Shop — reservation endpoint.
// POST JSON: { slug, app_name, price, name, email, business?, message?, "company-website"? (honeypot) }
// Emails info@webbcareconsultancy.com via Resend from the verified
// webbcareconsultancy.com domain. Does NOT touch a database — Supabase
// integration will land in a later deploy once Des picks the project / table.
//
// Modelled on netlify/functions/enquiry.js (same Resend account, same FROM
// domain). Returns JSON { ok: true } on success.

const FROM = 'Webb Digital App Shop <enquiries@webbcareconsultancy.com>';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function parseBody(event) {
  const ct = (event.headers['content-type'] || event.headers['Content-Type'] || '').toLowerCase();
  const raw = event.body || '';
  if (ct.includes('application/json')) {
    try { return JSON.parse(raw); } catch { return {}; }
  }
  const params = new URLSearchParams(raw);
  const out = {};
  for (const [k, v] of params) out[k] = v;
  return out;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { Allow: 'POST' }, body: 'method not allowed' };
  }

  const d = parseBody(event);
  const slug = String(d.slug || '').trim().slice(0, 80);
  const appName = String(d.app_name || d.appName || '').trim().slice(0, 120);
  const price = String(d.price || '').trim().slice(0, 12);
  const name = String(d.name || '').trim().slice(0, 120);
  const email = String(d.email || '').trim().slice(0, 160);
  const business = String(d.business || '').trim().slice(0, 160);
  const message = String(d.message || '').trim().slice(0, 1000);
  const honeypot = String(d['company-website'] || '').trim();

  if (honeypot) {
    // Pretend success — don't tip off bots.
    return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: true }) };
  }
  if (!slug || !appName || !name || !email) {
    return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'missing_fields' }) };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'bad_email' }) };
  }

  const TO = process.env.ENQUIRY_TO || 'info@webbcareconsultancy.com';
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[app-shop-reserve] RESEND_API_KEY not set');
    return { statusCode: 500, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'email_config' }) };
  }

  const subject = `App Shop reservation: ${appName} — ${name}`;
  const rows = [
    ['App', appName], ['Slug', slug], ['Price', price ? '£' + price : ''],
    ['Name', name], ['Email', email],
    ['Business', business], ['Message', message],
  ].filter(([, v]) => v);

  const text = `A new App Shop reservation came in from shop.webbcareconsultancy.com.\n\n`
    + rows.map(([k, v]) => `${k}: ${v}`).join('\n')
    + `\n\n— Reply to this email to reach ${email}.`;

  const htmlRows = rows
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#4b5576;font-weight:600;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#0b1640;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('');
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Inter,Arial,sans-serif;color:#0b1640">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;padding:28px 32px;border:1px solid #e3e8f4">
    <tr><td style="font-family:Manrope,Arial,sans-serif;font-weight:800;font-size:20px;color:#0b1640;padding-bottom:4px">New App Shop reservation</td></tr>
    <tr><td style="color:#4b5576;font-size:14px;padding-bottom:18px">${esc(appName)}</td></tr>
    <tr><td><table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5">${htmlRows}</table></td></tr>
    <tr><td style="color:#8a92a8;font-size:12px;padding-top:18px;border-top:1px solid #eef1f8;margin-top:12px">Reply directly to this email to reach ${esc(email)}.</td></tr>
  </table>
</td></tr></table></body></html>`;

  const body = { from: FROM, to: [TO], subject, text, html, reply_to: email };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[app-shop-reserve] Resend non-OK', res.status, errText.slice(0, 200));
      return { statusCode: 502, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'send_failed' }) };
    }
  } catch (err) {
    console.error('[app-shop-reserve] fetch failed', err && err.message);
    return { statusCode: 502, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'network' }) };
  }

  // Also log to the function console so Des can spot-check reservations in Netlify logs
  // (slug + email only — never the free-text message, which may contain personal details).
  console.log('[app-shop-reserve] OK', JSON.stringify({ slug, email }));

  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
};
