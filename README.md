# Block Stack

Block Stack is a simple browser game inspired by classic falling-block puzzles. It is built with plain HTML, CSS, and JavaScript, so it can be hosted as a static site without a build step.

## Features

- four difficulty modes: `Easy`, `Medium`, `Hard`, and `Hardest`
- different spawn behavior by difficulty
- per-difficulty high scores stored in browser `localStorage`
- responsive layout for desktop and mobile
- Netlify-ready static hosting configuration

## Play locally

Open `index.html` in a browser.

## Controls

- `Left / Right Arrow`: move
- `Up Arrow`: rotate
- `Down Arrow`: soft drop
- `Space`: hard drop
- `Enter`: restart with the current difficulty after game over

## High scores

High scores are stored locally in your browser. They are personal to that browser profile and are not designed to be trusted as a shared leaderboard.

## Deploy on Netlify

This repository is configured for Netlify:

- `netlify.toml` sets the publish directory to the repository root
- `_headers` applies security headers for the static site
- no build command is required

To deploy:

1. Import the repository into Netlify from GitHub.
2. Keep the default branch as `main`.
3. Confirm the publish directory is `.`.
4. Publish the site.

## Security notes

This is a static client-side game with no backend, accounts, or server-side data store. The main security hardening in this repo is focused on static hosting:

- strict Content Security Policy
- clickjacking protection
- restrictive browser permissions policy
- no third-party scripts or external asset dependencies

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
