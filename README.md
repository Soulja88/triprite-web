# Triprite website

React + Vite site that builds to plain static files for cPanel hosting.

## Commands

- `npm install` once, then `npm run dev` to work on it locally.
- `npm run build` writes the finished site to `dist/`.

## Uploading to cPanel

1. In File Manager, open the folder for the site (for example `public_html` or the staging subdomain's folder).
2. Upload the contents of `dist/` (including the hidden `.htaccess` file) and extract them there.
3. The `.htaccess` file sends every address to `index.html` so refreshing a page works, forces HTTPS, and sets caching.
   HTTPS needs a free SSL certificate switched on for the domain in cPanel first.

## Status

Phase 1 (pages and site shell) is done. Flight results, checkout, accounts and My trips are placeholders until Phases 2 and 3.
Legal pages are drafts with highlighted fill-in parts and must be reviewed by a lawyer before launch.

## Preview on your own computer

`npm run build:local` writes `dist-local/`, a copy that opens by double-clicking `index.html` (no server needed). Page addresses show as `#/help` in that copy. Use `dist/` for the real site.
