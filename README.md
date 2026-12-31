# My First Year on DEV · 我在 DEV 的第一年

A personal archive by [Xu Lingfeng](https://dev.to/xulingfeng), built for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

The Third Cup café is the setting. Read the Chinese Spring Festival couplet with its English gloss, change the view through the window, or take one of three paths: Sky (the seasons), Earth (the workbench), and People (the café). The separate catalog holds 102 articles. Both pages open in English. Choose 中文 for Simplified Chinese or use `?lang=zh` for a direct link. The original DEV titles stay in English.

## Run locally

Open `index.html` in a browser. Keep `catalog.html` and the `art/` folder alongside it. Both pages work offline; external DEV and museum links require an internet connection.

To rebuild with Python 3.10+ and test with Node.js 18+:

```sh
python build.py
node filters.test.cjs
```

No packages, accounts, API keys, or build services are required. The test covers the catalog inventory, month navigation, keyboard controls, filtering, and pagination.

## What is included

- `articles.json`: a curated snapshot from December 31, 2026, containing public DEV article titles, URLs, UTC publication dates, series, and short editorial notes; 19 entries are tagged as retrospectives or related reviews.
- `notes-01.json` and `notes-52.json`: English notes matched to the post numbers. Chinese notes are in `articles.json`.
- `build.py` combines the HTML templates, CSS, `window.svg` and JavaScript into two independent static pages. No API calls or analytics are needed at runtime.
- `index.html`, `catalog.html` and `art/`: generated pages and local artwork for static hosting.

## Art credits

Zha Shibiao (查士標), [Album of Seasonal Landscapes](https://www.clevelandart.org/art/1955.37), 1684. The Cleveland Museum of Art, Gift of Mr. and Mrs. Severance A. Millikin. Each of the following eight museum records is marked CC0. The museum web images were resized and converted to WebP. Previews are cropped in CSS; open a painting to see the uncropped image. Pairings with the months are editorial, not museum dates.

[May](https://www.clevelandart.org/art/1955.37.3) · [June](https://www.clevelandart.org/art/1955.37.4) · [July](https://www.clevelandart.org/art/1955.37.9) · [August](https://www.clevelandart.org/art/1955.37.12) · [September](https://www.clevelandart.org/art/1955.37.7) · [October](https://www.clevelandart.org/art/1955.37.6) · [November](https://www.clevelandart.org/art/1955.37.8) · [December](https://www.clevelandart.org/art/1955.37.11) · [Open Access](https://www.clevelandart.org/open-access)

The archive includes articles by Xu Lingfeng, including those published under The Third Cup. It does not include drafts, private account data, or articles by other community members. Some articles are marked archived in DEV's author dashboard but still have public URLs.
