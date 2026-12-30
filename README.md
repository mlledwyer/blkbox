# BLKBOX Lab

The BLKBOX Lab website: plain HTML, CSS and JavaScript, hosted on GitHub Pages. Anything on `main` is live.

- `index.html`: the home page
- `about/`, `privacy/`: drafts, with blanks in [brackets]
- `client/`: the client portal. `index.html` is the sign-in, `project.html` is what a client sees, `desk.html` is where the crew works
- `assets/keys.js`: the switch. While `turnstile` is empty, sign-in and the contact questions are a preview
- `assets/pdf/`: fonts and tools for the agreement PDF, loaded only when someone asks for one
- `assets/site.css`: the look
- `assets/boxes.js`: the nine flipping boxes
- `assets/menu.js`: the full-screen menu
- `assets/talk.js`: the five contact questions
- `mail-worker/worker.js`: the one Cloudflare Worker behind the contact questions and the client portal (not connected yet)
- `assets/*.svg`: logo, street seal, icon and service icons

**Preview status:** the preview address is new.blkboxlab.com (the `CNAME` file sets it), search engines are asked to stay away (the `robots` line in `index.html`), the contact questions and client sign-in aren't connected, so nothing is sent, and anything in [brackets] is waiting for real content.

## Turning on the portal and the contact questions

This is separate from any other site: its own Worker, database, address and email sending.

1. **Resend**: add blkboxlab.com as a sending domain, using a subdomain such as `send.blkboxlab.com` for its DNS records. Leave the Google mail records alone. Make an API key.
2. **Turnstile** (Cloudflare): make a widget for `blkboxlab.com`. It covers `new.blkboxlab.com` too.
3. **D1** (Cloudflare): make a database called `blkbox`. The tables make themselves.
4. **Worker** (Cloudflare): make one called `blkbox-mail` and paste in `mail-worker/worker.js`.
   - Binding: D1 database, named `DB`
   - Secrets: `RESEND_API_KEY`, `TURNSTILE_SECRET`
   - Variables: `MAIL_TO` (shared address), `MAIL_FROM` (`BLKBOX Lab <hello@blkboxlab.com>`), `DESK` (who runs the desk: `Name <email>, Name <email>`)
   - Custom domain: `api.blkboxlab.com`
5. Open `https://api.blkboxlab.com/health`. It should say `"ok": true` with nothing under `missing`.
6. Only then, put the Turnstile **site** key (the public one) in `assets/keys.js` and push.

**Agreements** stay off until `LEGAL` (the legal business name) is added as a variable. Have a lawyer read the standard agreement first.
**Online payment** stays off until `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are both added. The webhook address is `https://api.blkboxlab.com/stripe`, for the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `charge.refunded`.
**When the site moves to blkboxlab.com**, add the variable `SITE_URL` = `https://blkboxlab.com`, so links in emails point there.

People named in `DESK` can add and remove other crew from the desk, under The crew. They can only be removed by editing `DESK` and then removing them on the desk.

When `worker.js` and the pages change together, paste the Worker into Cloudflare first, then push.

This repository is public. Never add passwords, keys or client details that haven't been approved.

Font: Archivo, under the SIL Open Font License.
