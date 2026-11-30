// Receiver for lsn-email-mcp's daily inbox health-check.
// Validates a shared secret header, then sends an email via Resend to Des.
// RESEND_API_KEY lives only on the shop; this endpoint is the shop-side proxy
// that keeps that secret from needing to be duplicated onto lsn-email-mcp.
//
// Env vars read:
//   - RESEND_API_KEY        (required; already set on the shop for enquiry.js)
//   - INBOX_ALERT_SHARED    (required; same value set on lsn-email-mcp)
//   - INBOX_ALERT_TO        (optional; defaults to des@webbcareconsultancy.com)

const FROM = "Webb AI inbox health <enquiries@webbcareconsultancy.com>";
const ALERT_TO_DEFAULT = "des@webbcareconsultancy.com";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function constantTimeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "method not allowed" };
  }
  const expected = process.env.INBOX_ALERT_SHARED;
  const got = event.headers["x-webb-alert-shared"] || event.headers["X-Webb-Alert-Shared"] || "";
  if (!expected || !constantTimeEq(got, expected)) {
    return { statusCode: 401, body: "unauthorized" };
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("inbox-alert: RESEND_API_KEY missing");
    return { statusCode: 500, body: "resend not configured" };
  }
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return { statusCode: 400, body: "bad json" }; }

  const checked = Number(body.checked) || 0;
  const rows = Array.isArray(body.rows) ? body.rows : [];
  const failing = rows.length;
  if (failing === 0) {
    // Nothing to send — caller shouldn't fire if nothing failed, but be lenient.
    return { statusCode: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: true, skipped: "no_failures" }) };
  }

  const to = process.env.INBOX_ALERT_TO || ALERT_TO_DEFAULT;
  const subject = `Webb AI inbox health: ${failing} of ${checked} inbox(es) failing`;
  const text =
    `${failing} of ${checked} inbox(es) failed their daily refresh check.\n\n` +
    rows.map((r) => `  ${r.email}  reason=${r.reason}${r.status ? `  http=${r.status}` : ""}`).join("\n") +
    `\n\nRe-authorise each failing inbox from https://lsn-email-mcp.netlify.app (Connect button).\n` +
    `\n— sent automatically by the shop's inbox-alert endpoint.`;

  const rowsHtml = rows
    .map((r) => `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#0b1640">${esc(r.email)}</td><td style="padding:6px 0;color:#b02424">${esc(r.reason)}${r.status ? ` (http ${esc(r.status)})` : ""}</td></tr>`)
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Inter,Arial,sans-serif;color:#0b1640">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;padding:28px 32px;border:1px solid #e3e8f4">
    <tr><td style="font-family:'Space Grotesk',Arial,sans-serif;font-weight:800;font-size:20px;color:#b02424;padding-bottom:4px">Inbox health: ${failing} of ${checked} failing</td></tr>
    <tr><td style="color:#4b5576;font-size:14px;padding-bottom:18px">Daily refresh check failed for the inbox(es) below.</td></tr>
    <tr><td><table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5">${rowsHtml}</table></td></tr>
    <tr><td style="color:#8a92a8;font-size:12px;padding-top:18px;border-top:1px solid #eef1f8;margin-top:12px">
      Re-authorise from <a href="https://lsn-email-mcp.netlify.app/" style="color:#2563eb">https://lsn-email-mcp.netlify.app/</a>.
    </td></tr>
  </table>
</td></tr></table></body></html>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ from: FROM, to: [to], subject, text, html }),
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error("inbox-alert: Resend failed", res.status, txt);
    return { statusCode: 502, body: "email send failed" };
  }
  return { statusCode: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: true, sent: 1 }) };
};
