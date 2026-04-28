# Hosting Notes

This game is a static site. There is no backend, no login, and no server-side data store, so the main hosting tasks are:

- serve it over HTTPS
- add security headers
- avoid trusting client-side scores as a shared leaderboard

## Included hardening

This folder now includes:

- `index.html`: a browser-enforced meta Content Security Policy and `Referrer-Policy`
- `_headers`: custom headers for Netlify and Cloudflare Pages style deployments
- `vercel.json`: response header configuration for Vercel
- `.nojekyll`: helps GitHub Pages serve the folder as a plain static site

## Platform notes

### Netlify

- Deploy this folder as the publish directory.
- `netlify.toml` is included and sets the publish directory to `.` with no build step.
- Netlify can read the `_headers` file and apply the security headers to static assets.
- If this folder is the repository root, Netlify can usually deploy with the default import flow.
- If the repository root is one level above this folder, set the Netlify base directory to `tetris-game`.

### Cloudflare Pages

- Deploy this folder as the static output.
- Cloudflare Pages can also read the `_headers` file for static asset responses.

### Vercel

- Deploy this folder as a static project.
- Vercel can read `vercel.json` and apply the headers rules there.

### GitHub Pages

- Enable HTTPS in the repository Pages settings.
- `.nojekyll` is included because this project is just static files.
- I did not add a GitHub Pages header config because I did not find an official built-in custom-header mechanism comparable to Netlify `_headers`, Cloudflare `_headers`, or Vercel `vercel.json`.
- Practical implication: GitHub Pages is fine for simple hosting, but if you want strict response-header control you may prefer Netlify, Vercel, or Cloudflare Pages.

## Leaderboard trust

High scores are stored in browser `localStorage`. That means:

- personal scores are fine
- public leaderboards are not trustworthy without a backend

If you later want a real shared leaderboard, the server must validate or control submitted scores. Client-only scores can always be modified by players.
