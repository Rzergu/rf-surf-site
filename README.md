# RF-SURF website

Static site (plain HTML/CSS/JS, no build step) deployed to Cloudflare as a
Worker with static assets (`wrangler.jsonc` → `public/`).

```
rf-surf-site/
├── wrangler.jsonc        # Cloudflare config: serve ./public
└── public/
    ├── index.html        # landing page
    ├── 404.html          # shown for unknown URLs
    ├── favicon.svg
    ├── _headers          # security/cache headers
    └── assets/
        ├── styles.css
        └── main.js       # nav, scroll reveal, contact form, hero waterfall
```

## Preview locally

```bash
npx wrangler dev
```

## Deploy

Connected to Git: every push to `main` builds and deploys automatically
(deploy command `npx wrangler deploy`, no build command).

Manual deploy from your machine:
```bash
npx wrangler login
npx wrangler deploy
```

## Before going live — edit these

- **Product names, specs and prices** in `index.html` are placeholders. Replace them with your real lineup.
- **Contact email**: `hello@rf-surf.com` in `index.html` (the `mail-link` anchor).
- **Code sample** uses an example `rfsurf` Python package. Swap it for your real driver/API.

## Contact form

Right now the form opens the visitor's email client (`mailto:`), so it works without a backend.
To receive submissions server-side, add a Pages Function at `functions/api/contact.js`
and forward to an email/API service (e.g. Resend, Mailchannels, or a Slack webhook),
then change the form handler in `assets/main.js` to `fetch("/api/contact", …)`.
