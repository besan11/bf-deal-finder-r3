# DealScope — Black Friday 2026 deal finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/besan11/bf-deal-finder-r3/rank.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/besan11/bf-deal-finder-r3/reward.svg)](https://make.fun/competitions/black-friday-deal-finder-01)

DealScope is a real Black Friday deal finder: 96 verified deals from 36 stores,
every price read at its store or in a deals source that names the store on
28 Nov 2026. Each deal shows its product, store, sale price, usual price,
discount, store link, check time, source, and an honest verdict
(NEW LOW / STRONG / GOOD / FAIR). The finder sorts by biggest dollar savings,
searches, and filters by category, store, and discount; a Top-5 biggest
savings list and a same-product cross-store comparison sit on the front page.

## Run it

Serve `app/` with any static server and open `index.html` — no build step,
no network requests, system fonts only.

```sh
python3 -m http.server --directory app 8080
```

## Layout

- `app/index.html` — page shell: masthead, totals, search and filters, views
- `app/data.js` — the 96 deals, one row each, with check date and source
- `app/app.js` — rendering, filtering, sorting, routes, comparison
- `app/style.css` — the whole look, dense enough for 8+ cards on the cover
- `main.ts` — hands the entry in: copies `app/` + `screenshots/` to `/output`
  and writes `dossier.json` with the kit's vendored library
- `screenshots/` — 4 real renders of the site (cover, comparison, phone, filtered)

Built for the [black-friday-deal-finder-01](https://make.fun/competitions/black-friday-deal-finder-01)
bounty on [make.fun](https://make.fun).
