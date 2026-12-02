# Prank Port · a fake triple-A launcher that ends in a prank

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen?style=flat-square)](https://www.enqwq.cc.cd/)
[![Pages](https://github.com/wj5666619/gta-prank-port/actions/workflows/pages.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/pages.yml)
[![Link check](https://github.com/wj5666619/gta-prank-port/actions/workflows/link-check.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/link-check.yml)
[![Smoke](https://github.com/wj5666619/gta-prank-port/actions/workflows/smoke.yml/badge.svg)](https://github.com/wj5666619/gta-prank-port/actions/workflows/smoke.yml)
[![Version](https://img.shields.io/badge/version-1.3.0-informational?style=flat-square)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue?style=flat-square)](LICENSE)
[![Assets: CC0](https://img.shields.io/badge/assets-CC0-lightgrey?style=flat-square)](LICENSE-ASSETS.md)
[![Telegram](https://img.shields.io/badge/Telegram-join-2CA5E0?style=flat-square&logo=telegram)](https://t.me/wj5666619gta)

> Live: https://www.enqwq.cc.cd/
> Community (Telegram): https://t.me/wj5666619gta
> 中文说明：[README.md](README.md)

A purely static, dependency-free, **zero-third-party-request** prank site template. The front half — loading screen, cover, opening film, seven-step first-run setup — reproduces the reference site's layout with the same footage and measured values; the tail — the actual prank — is entirely your images, videos, audio and text cards. All sound is synthesised live with WebAudio (the repo ships no audio files), and the ending QR code is drawn locally by a bundled MIT library, so it still scans offline.

## Project facts

| Item | Value |
| --- | --- |
| Live demo | https://www.enqwq.cc.cd/ (Cloudflare Pages, builds straight from `main`) |
| About page | https://www.enqwq.cc.cd/about |
| Repository | https://github.com/wj5666619/gta-prank-port |
| Version | `v1.3.0` — see [`CHANGELOG.md`](CHANGELOG.md) and [Releases](https://github.com/wj5666619/gta-prank-port/releases) |
| Stack | plain HTML/CSS/JS — no framework, no package manager, no build step |
| First screen | 231 KB raw (fonts inlined as base64, ~90 KB gzipped); footage is lazy-loaded, all media 10.9 MB |
| Browsers | Chrome / Edge / Safari 15+ / Firefox 100+; landscape on iOS |
| Runtime deps | none; two MIT libraries (QR, ZIP) are vendored |
| License | code MIT, self-made assets CC0, reference-site footage excluded (see [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)) |

![loading](docs/shot-loading.jpg)

## What it does

1. **Loading** — pseudo-progress bar, fake stage log, `READY TO START` at 36 % (same threshold as the reference).
2. **Cover** — key art with a `PLAY PRANK` button and an "unaffiliated" disclaimer.
3. **Cinema** — two self-hosted clips (15 s + first 39 s of the opening), then the seven-step setup dialog.
4. **Setup** — navigation / type / subtitles / brightness / finish / legal / terms, keyboard-driven, results stored in `localStorage` only (they change nothing on screen; it is part of the act).
5. **Prank** — your `prank.items`: `text` / `image` / `video` / `audio` / `embed` / `download` / `queue` (built-in fake progress bar that stalls at 99.9%, or a queue that gets jumped), each with an optional duration, caption and 404-safe fallback card.
6. **Ending** — `WASTED` (renameable), replay, share card export, and a locally generated QR code.

![ending](docs/shot-ending.jpg)

| Setup | Prank |
| --- | --- |
| ![setup](docs/shot-menu.jpg) | ![prank](docs/shot-prank.jpg) |
| Seven-step first-run setup | The prank slot (Rickroll by default) |

![studio](docs/shot-studio.jpg)

The whole run, six screens back to back:

![demo](docs/demo.gif)

## Quick start

```bash
# Option A: double-click index.html — fonts are inlined, file:// works
# Option B: any static server (closer to production)
python -m http.server 8080   # then open http://localhost:8080
```

Three ways to customise, lightest first:

1. Edit `config.js` in the repo root and refresh.
2. Open `studio.html`: change copy, media and timings visually, hit **Preview**, then **Download config.js** or **Export ZIP**.
3. Drop your files into `assets/media/` and reference them by relative path.

## Repo layout

```
prank-port/
├── index.html            # loading → cover → cinema → setup → prank → ending
├── studio.html           # visual config editor (drag & drop, presets, ZIP export)
├── about.html            # project page: how to play, what to change, licensing
├── 404.html              # bounces unknown URLs back to the launcher
├── config.js             # the single source of truth
├── sw.js                 # service worker (offline + version switch)
├── site.webmanifest      # PWA manifest
├── _headers              # long-cache and security headers for Cloudflare Pages
├── assets/
│   ├── css/              # app.css, setup.css, fonts.css (base64), studio.css
│   ├── js/               # launch.js, setup.js, sfx.js (WebAudio only), studio.js
│   ├── img/              # logo, cover, loading art, calibration, icons, og-cover
│   ├── vendor/           # qr/ (qrcode-generator 1.4.4, MIT), zip/ (fflate 0.8.2, MIT)
│   └── media/            # cinema/ (front-half clips) + rickroll.* placeholder
├── scripts/              # check-links.mjs, smoke.mjs, set-site-url.mjs
├── docs/                 # DEPLOY.md, screenshots, demo.gif
└── .github/              # workflows (smoke / link-check / pages / cloudflare) + issue forms
```

## Configuration

| Key | What it does | Default |
| --- | --- | --- |
| `brand.title` | Browser title | `Prank Port` |
| `brand.playLabel` | Cover CTA label | `PLAY PRANK` |
| `brand.affiliation` | Bottom-right disclaimer | `Unaffiliated with Rockstar Games` |
| `brand.followLabel` / `followUrl` | Footer handle + link | `JOIN TELEGRAM` + community |
| `media.loading` / `title` | Loading video / animated cover title | `assets/media/cinema/*.mp4` |
| `media.film.studio` / `opening` | PLAY film, opening reel | `assets/media/cinema/*.mp4` |
| `media.openingStop` | Seconds to cut the opening | `39` |
| `loading.readyAt` | Progress % that unlocks Start | `36` |
| `setup.enabled` / `remember` | Show the seven-step dialog / persist choices | `true` / `true` |
| `prank.bgm` / `bgmVolume` | Optional music under the prank | empty / `0.8` |
| `prank.items[]` | `text` / `image` / `video` / `audio` / `embed` / `download` / `queue` + `duration`, `caption`, `loop`, `keepMuted`, `fallbackTitle` | one video + one card |
| `ending.title` | Ending headline | `WASTED` |
| `ending.links[]` | Extra buttons under the ending | empty |
| `options.muted` / `prankControls` / `jokeBadge` / `shareQr` | Default mute, playback controls, corner badge, ending QR | `true` |
| `options.gamepad` / `helpKeys` | Gamepad polling (A confirm, B back, d-pad/stick navigate) / `?` shortcut sheet | `true` |
| `cover.video` | Optional looping cover clip, falls back to `cover.art` | empty |
| `sound.enabled` / `master` / `files` / `volumes` | SFX switch, volume, cue overrides | `true` / `0.85` / `{}` |

Cues (`ready`, `confirm`, `whoosh`, `sting`, `glitch`, `tab`, `option`, `adjust`, `down`, `impact`, `up`, `tick`) map to the reference site's UI sounds; point `sound.files.confirm` at a WAV to replace the synthesised one.

`download` needs no media: the bar climbs to `stallAt` (99.9% by default), freezes with `CONNECTION LOST`, `RETRY` replays it, then it advances after `duration`. `queue` starts at `start`, ticks down by `rate` per second and gets jumped back at `bumpAt` (62%) with `QUEUE REBUILT · PRIORITY PASS REQUIRED` — also no media.

### URL switches

`?lite=1` skips the heavy loading/cover videos (auto under save-data) · `?motion=0` reduces motion · `?mute=1` starts muted (`?mute=0` forces sound) · `?fast=1` speeds everything up · `?phase=loading|cover|cinema|menu|prank` jumps to a stage · `?to=2` starts at the 2nd prank item · `?preset=office|campus|couple` loads a copy preset · `?nosetup=1` skips the setup dialog · `?rotate=0` suppresses the portrait hint.

### Keyboard & gamepad

`Enter`/`Space` confirm · `Esc` back or skip a prank item · `←`/`→` change options and scrub video · `M` mute · `X`/`A` footer share/follow · `F` fullscreen · `?` the shortcut sheet. A connected gamepad is detected automatically (A confirm, B back, d-pad or left stick navigation); the ending `SHARE` button uses `navigator.share` when available and falls back to the X composer.

## Deploy

1. Push the folder to a repo's `main` branch.
2. **Settings → Pages → Source: GitHub Actions** (a ready `pages.yml` is included), or deploy from the branch.
3. Open `https://<user>.github.io/<repo>/`.

Custom domain: run `node scripts/set-site-url.mjs https://your.domain` (add `--dry` first) — it rewrites `og:url`, `og:image`, `canonical`, `robots.txt`, `sitemap.xml`, `site.webmanifest` and the README demo links, and (unless you pass `--no-cname`) writes `CNAME`. Three deployment paths — Cloudflare Pages, your own server, GitHub Pages with a custom domain — are spelled out in [`docs/DEPLOY.md`](docs/DEPLOY.md); the root `_headers` file already carries long-cache and security headers for Cloudflare Pages.

## CI

- **pages.yml** — builds and publishes on every push to `main`.
- **smoke.yml** — Playwright walks loading → setup → prank controls (including the pause assertion) → ending + share card + local QR → Studio drop zone, and asserts **every request stays same-origin**.
- **link-check.yml** — weekly (and on config changes) external-link sweep; red means a link died.

> Playwright's bundled Chromium has no H.264, so the prank video ships both `rickroll.mp4` and `rickroll.webm`; the WebM is what keeps CI green.

## Differences from the reference site

| Area | Reference | This project |
| --- | --- | --- |
| Setup background | 95 KB hand-written `scenery.css` | CSS scenery redrawn from the same element names and coordinates |
| Opening length | Full 4-minute reel | 0–39 s (PRESENTS cut at 37 s, out at 39 s) |
| `wasted` | Separate `wasted.mp4` | Self-drawn `WASTED` ending page with replay / share / custom exits |
| Prank content | Built in | Entirely your `prank.items` (Rickroll slot by default) |
| Setup choices | Actually change input, subtitles, brightness | Recorded only — this is a prank template, not a game |

## Licensing

- **Code**: MIT (`LICENSE`).
- **Self-made assets** (logo, calibration art, fallback illustrations, placeholder video/audio, screenshots): CC0 (`LICENSE-ASSETS.md`).
- **Front-half footage** (loading / title / studio / opening) and the cover art are re-hosted for demo purposes only; rights stay with the original site. Replace them with your own material before commercial use or redistribution.
- **Prank media**: the bundled `rickroll.*` is an original placeholder generated by this project (CC0). Your own edit stays yours.
- Fonts: Barlow Condensed and Kumbh Sans, SIL Open Font License 1.1.
- Full terms: [`DISCLAIMER.md`](DISCLAIMER.md).

Please keep pranks harmless: no scare tactics, fraud, harassment, illegal content or anything involving minors, and never use someone's real photos or private data as the punchline.

## Documentation

| Document | Contents |
| --- | --- |
| [`README.md`](README.md) | Chinese README with the full configuration guide |
| [`CHANGELOG.md`](CHANGELOG.md) | Release notes, including every audit fix |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Cloudflare Pages, your own server, GitHub Pages |
| [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md) | MIT / CC0 / reference-site footage / third-party split |
| [`DISCLAIMER.md`](DISCLAIMER.md) | Terms and boundaries |
| [`SECURITY.md`](SECURITY.md) | How to report vulnerabilities, known risks |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Issue / PR conventions and checklist |

Repo settings already configured: description, homepage `https://www.enqwq.cc.cd/`, 14 topics, Discussions on, latest release `v1.3.0`. Social preview ships as `docs/social-preview.jpg` (1280×640) — upload it once under **Settings → Social preview**.

## FAQ

- **No sound?** Browsers need one click or key press before audio unlocks — hit START / PLAY once. The mute button sits top-right during the prank, and `M` toggles it.
- **Can I just double-click `index.html`?** Yes, fonts are inlined. But `file://` blocks local fetches, so use a static server when testing custom SFX or drag-and-drop media.
- **Why is the opening only 39 s?** It cuts at the PRESENTS title card like the reference; set `media.openingStop` to `0` to play the whole reel.
- **How do I change the domain?** `node scripts/set-site-url.mjs https://your.domain` rewrites canonical / og / sitemap / robots / README in one go; see [`docs/DEPLOY.md`](docs/DEPLOY.md).
- **Can I use it commercially?** Code (MIT) and self-made assets (CC0) yes; the reference-site footage, cover art and loading stills no — replace them first.

## Links

- Changelog: [`CHANGELOG.md`](CHANGELOG.md)
- 中文说明：[`README.md`](README.md)
- Telegram: https://t.me/wj5666619gta
