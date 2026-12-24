# Lặng – Focus Mode

Browser extension (Firefox first, also Chrome) that hides the parts of news sites and social networks that pull
you in, and leaves the rest alone.

| Site | What it can hide |
| --- | --- |
| VnExpress, Tuổi Trẻ, Thanh Niên, Dân Trí | Comments; related and most-read blocks on article pages |
| Facebook (www) | Comments; posts you don't follow in the home feed; the Reels strip and menu shortcut |
| Reddit (www, new design) | Comments; home-feed posts from communities you haven't joined |

- Everything is hidden by default. Each site and each item has its own switch.
- Quick control: the toolbar button, a 5-minute pause, and `Alt+Shift+L`.
- "Show comments" and "Show" buttons bring hidden things back in place.
- When it isn't clear whether you follow someone, the post stays visible.
- No data collection, no network requests, no dependencies, no build step.

It is not an ad blocker.

## Install from source

- Firefox: `about:debugging` → This Firefox → Load Temporary Add-on → `manifest.json`.
- Chrome: use the unpacked Chrome build (it needs a slightly different manifest).

## Tests

```bash
node --test
```
