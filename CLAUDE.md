# CLAUDE.md

Shared rules, build/publish scripts, release steps and `.env` live in the parent hub repo (`extension-hub`, this
repo is its submodule `extensions/lang-focus`): see `../../CLAUDE.md`.

**Lặng – Focus Mode**: hides comments, unfollowed posts, Reels and related news on six sites. What each site
supports is in `README.md`. It hides content, it does not block sites or ads.

## Rules of behaviour

- **Unsure → show.** Hiding an article or a followed person's post is worse than missing a suggestion.
- Order: global switch or pause → site switch → item. All items default to hidden.
- Comments and unfollowed posts leave a button in place. Reels and related blocks leave nothing.
- `notFollowing` and the Reels strip only act on the home feed.

## Layout

- `src/config.js`: sites, items, `hiddenItems()`. `src/rules.js`: post and label rules. Both are pure, set
  `globalThis.LANG` and are covered by `test/`.
- `src/store.js`: `storage.sync` key `site:<id>` per site; `storage.local` `enabled` + `pausedUntil`.
- `src/page.js` (content, `document_start`): writes `<html data-lang-site data-lang-hide="…">` with the defaults
  before storage answers, so nothing flashes. Offers `LANG.page` (`has`, `reveal`, `watch`, buttons).
- `src/sites/*.css` react to those attributes. `news.js`, `reddit.js`, `facebook.js` add buttons and read feeds.
- `src/background.js`: shortcut, "OFF" badge, alarm at the end of a pause. It is a **module** in both browsers;
  the hub's `build.sh` keeps `"type": "module"` for Chrome.
- `src/ui.js` + `popup.*` / `options.*`, `src/ui.css`. All texts are in `_locales/{en,vi}`.
- `icons/`: `node scripts/make-icons.mjs`.

## Adding a site or item

Add it to `SITES` in `config.js`, `host_permissions` and `content_scripts` in the manifest, `item_*`/`hint_*` in both
locales, and a CSS rule scoped by `data-lang-site`/`data-lang-hide`.

## Gotchas

- Facebook class names are random. Use roles, `aria-label`, `data-ad-rendering-role`, `aria-posinset` and button
  texts (Vietnamese + English only). Nodes belong to React: add attributes and our own elements, never move or
  remove its nodes.
- Facebook comment block = highest ancestor of a comment without the post's author, text or action bar. "Like"
  and "Comment" buttons inside comments and reply forms don't count as the action bar.
- Reddit: a signed-out home has `pagetype="popular"`, and nothing is filtered there.
- The logged-in Facebook and Reddit home feeds were never seen while writing this (2026-12-24): their rules come from
  public pages and mock-ups. Never commit HTML saved from a signed-in account; this repo is public.

## Commands

```bash
node --test
../../scripts/build.sh lang-focus
npx web-ext lint --source-dir dist/firefox   # 0 errors / 0 warnings
```

`docs/PUBLISHING.md` has the store texts and reviewer notes.
