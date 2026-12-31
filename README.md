# My First Year on DEV · 我在 DEV 的第一年

A personal archive by [Xu Lingfeng](https://dev.to/xulingfeng), built for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

The Third Cup café is the setting: a pair of Spring Festival couplets frames the entrance, and an illustrated scroll opens to eight monthly stories. The separate catalog holds 102 public articles and lets you browse by month, DEV series, or retrospective. Selected notes and the interface are currently in Simplified Chinese; article links lead to the original DEV posts.

## Run locally

Open `index.html` in a browser. Keep `catalog.html` in the same directory so the monthly links and back navigation work. Both pages are self-contained; only the original DEV articles require an internet connection.

To rebuild with Python 3.10+ and test with Node.js 18+:

```sh
python build.py
node filters.test.cjs
```

No packages, accounts, API keys, or build services are required. The test covers the catalog inventory, month navigation, keyboard controls, filtering, and pagination.

## What is included

- `articles.json`: a curated snapshot from December 31, 2026, containing public DEV article titles, URLs, UTC publication dates, series, and short editorial notes; 19 entries are tagged as retrospectives or related reviews.
- `build.py`, `layout.html`, `edition.css`, and `issue.js`: sources for both pages. The café illustration is inline SVG.
- `index.html` and `catalog.html`: generated pages, ready for any static host.

The archive includes articles by Xu Lingfeng, including those published under The Third Cup. It does not include drafts, private account data, or articles by other community members. Some articles are marked archived in DEV's author dashboard but still have public URLs.
