// BLKBOX Lab mail (Cloudflare Worker "blkbox-mail").
// Takes the site's five questions, checks Cloudflare Turnstile (spam protection), emails the answers through Resend,
// and sends the person who wrote a copy.
//   POST /send      GET /health shows what's connected
// Secrets (set in Cloudflare, never in this file): RESEND_API_KEY, TURNSTILE_SECRET
// Variables: MAIL_TO (who gets the messages), MAIL_FROM (such as: BLKBOX Lab <hello@blkboxlab.com>)

const ALLOWED = ["https://blkboxlab.com", "https://www.blkboxlab.com", "https://new.blkboxlab.com"];
const NEEDS = ["RESEND_API_KEY", "TURNSTILE_SECRET", "MAIL_TO", "MAIL_FROM"];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), origin = request.headers.get("Origin") || "";
    const headers = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "3600",
      "Cache-Control": "no-store",
      "Vary": "Origin",
      "Content-Type": "application/json"
    };
    const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (url.pathname === "/health") return reply({ ok: NEEDS.every((k) => env[k]), missing: NEEDS.filter((k) => !env[k]) });
    if (url.pathname !== "/send" || request.method !== "POST") return reply({ ok: false }, 404);
    if (!ALLOWED.includes(origin)) return reply({ ok: false }, 403);
    try { return await send(request, env, ctx, reply); }
    catch (e) { console.log("failed", String(e)); return reply({ ok: false }, 500); }
  }
};

const line = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const long = (v, n) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, n);
const esc = (v) => v.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function send(request, env, ctx, reply) {
  if (!NEEDS.every((k) => env[k])) return reply({ ok: false }, 503);
  const raw = await request.text();
  if (raw.length > 40000) return reply({ ok: false }, 413);
  let b;
  try { b = JSON.parse(raw); } catch (e) { return reply({ ok: false }, 400); }
  if (!b || typeof b !== "object") return reply({ ok: false }, 400);

  const name = line(b.name, 200), email = line(b.email, 200), company = line(b.company, 200);
  const answers = (Array.isArray(b.answers) ? b.answers : []).slice(0, 6).filter(Array.isArray).map((a) => [line(a[0], 200), long(a[1], 4000)]);
  if (!name || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || !answers.length) return reply({ ok: false }, 400);
  if (!(await human(request, env, b.token))) return reply({ ok: false, check: true }, 403);

  const rows = answers.concat([["Name", name], ["Email", email], ["Company or brand", company || "Not given"]]);
  const text = rows.map(([k, v]) => `${k}\n${v}`).join("\n\n");
  const sent = await post(env, {
    from: env.MAIL_FROM, to: [env.MAIL_TO], reply_to: email,
    subject: `${company || name}: ${line(answers[0][1], 80)}`,
    text: `${text}\n\n---\nFrom the five questions on blkboxlab.com. Reply to this email to answer ${name}.`,
    html: page(`${name} wants to make noise.`, "", rows, `Hit reply. It goes straight to ${esc(name)}.`)
  });
  if (!sent) return reply({ ok: false }, 502);

  // Their copy. If it can't be delivered, the message has still arrived, so the site doesn't show an error.
  const intro = "We’ll write back to you here. This is a copy of what you sent us, so you have it.";
  const copy = post(env, {
    from: env.MAIL_FROM, to: [email], reply_to: env.MAIL_TO,
    subject: "Got it. Here’s what you sent us.",
    text: `Got it, ${name}.\n\n${intro}\n\n${text}\n\n---\nWant to add something? Just reply.\n\nBLKBOX Lab\n\nDidn’t send this? You can ignore it.`,
    html: page(`Got it, ${name}.`, intro, rows, "Want to add something? Just reply.<br><br>Didn’t send this? You can ignore it.")
  });
  if (ctx && ctx.waitUntil) ctx.waitUntil(copy); else await copy;
  return reply({ ok: true });
}

async function human(request, env, token) {
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: String(token || ""), remoteip: request.headers.get("CF-Connecting-IP") || undefined })
  });
  return !!(await r.json()).success;
}

async function post(env, message) {
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify(message)
    });
    if (!r.ok) console.log("resend", r.status, (await r.text()).slice(0, 500));
    return r.ok;
  } catch (e) { console.log("resend", String(e)); return false; }
}

function page(title, intro, rows, foot) {
  const F = "Archivo,'Helvetica Neue',Helvetica,Arial,sans-serif";
  const list = rows.map(([k, v]) => `<p style="margin:0 0 4px;font:700 14px/20px ${F}">${esc(k)}</p><p style="margin:0 0 22px;font:400 17px/26px ${F};white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word">${esc(v)}</p>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BLKBOX Lab</title></head>
<body style="margin:0;padding:0;background-color:#F1E8D4"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1E8D4"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;border:6px solid #0B0B0B;color:#0B0B0B">
<tr><td bgcolor="#0B0B0B" style="padding:22px 28px;font:italic 900 28px/32px ${F};color:#F1E8D4">BLKBOX <span style="background-color:#FF8000;color:#0B0B0B">&nbsp;LAB&nbsp;</span></td></tr>
<tr><td bgcolor="#FFFFFF" style="padding:36px 28px 16px;background-color:#FFFFFF"><h1 style="margin:0 0 24px;font:900 36px/38px ${F};letter-spacing:-1px;overflow-wrap:anywhere">${esc(title)}</h1>${intro ? `<p style="margin:0 0 28px;font:400 17px/26px ${F}">${intro}</p>` : ""}${list}</td></tr>
<tr><td bgcolor="#FF8000" style="padding:22px 28px;border-top:6px solid #0B0B0B;font:700 15px/23px ${F};color:#0B0B0B">${foot}</td></tr>
</table></td></tr></table></body></html>`;
}
