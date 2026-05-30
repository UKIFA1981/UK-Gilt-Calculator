# Gilt Explorer

A clean, private tool for browsing every UK conventional gilt in issue and modelling
what an investment in any one of them would return.

It runs entirely in your browser. There are **no logins, no analytics, no cookies and
no external network calls** — nothing identifies you, and nothing leaves your device.

---

## What's in here

```
Gilt Calculator/
├─ index.html      Main list of all 70 conventional gilts (sortable, sticky headings)
├─ gilt.html       Single-gilt page: investment illustration + modified duration
├─ css/styles.css  Styling (system fonts only, light & dark)
└─ js/
   ├─ data.js      The price snapshot — all 70 gilts (edit this to refresh prices)
   ├─ calc.js      Shared maths, formatting, price-override storage
   ├─ main.js      The table page
   └─ gilt.js      The detail / calculator page
```

## How to open it

Just double-click **`index.html`** — it opens in any browser, no install needed.
Click any column heading to sort; click a gilt to model an investment.

## The main screen

Shows all 70 conventional gilts with: name, ticker, clean price, dirty price, income
yield, gross redemption yield (yield to maturity), maturity date and modified duration.
Headings stay pinned as you scroll, every column sorts, and you can search or filter by
maturity band.

## The gilt page

Asks **"Do you want to illustrate an investment in this gilt?"**, then lets you enter:

* the **amount** you want to invest (in £),
* an **inflation assumption** (default 3%, change it freely),
* the **interactive investor trade fee** (default £3.99), and
* the **clean and dirty prices** — pre-filled from the snapshot but fully editable.

It then shows, in £ and %:

* **income yield** (running yield = annual coupon ÷ clean price),
* **capital return** to maturity,
* **yield to maturity** (gross redemption yield),
* total coupon income, redemption value, total profit, total return, and the same in
  **real (inflation-adjusted)** terms,
* a concise **modified duration** answer to *"How sensitive and volatile is this gilt to a
  1% change in the BoE base rate?"*, with a drop-down explaining exactly how it's derived.

### Editing prices

Type a fresher clean/dirty price into the boxes and the whole illustration updates live.
Press **Save price edits** to make that price stick across the app (it'll show as *EDITED*
on the main list too). **Reset to snapshot** restores the original. Saved edits live only
in your own browser's local storage.

---

## Refreshing the prices

The tool ships with a dated snapshot (see the "Prices as of…" badge, currently
**29 May 2026**). Gilt prices move whenever markets are open, so to refresh:

**Quick way (a few gilts):** open a gilt's page and type the new clean/dirty price in,
then *Save price edits*.

**Full refresh (all gilts):** open `js/data.js` and update the `clean`, `dirty`,
`accrued`, `md` and `gry` numbers, plus the `SNAPSHOT_DATE` at the top. Reliable free
sources of end-of-day gilt reference prices:

* **Tradeweb FTSE Gilt Closing Prices** — the official reference prices, free for
  non-commercial use the next day: <https://reports.tradeweb.com/closing-prices/gilts/>
* **DMO** historical/aggregate data: <https://www.dmo.gov.uk/data/gilt-market/>
* Broker pages (e.g. Hargreaves Lansdown's gilt prices) for an intraday cross-check.

> Why isn't it pulled automatically? A browser-only page can't silently fetch live gilt
> prices — there's no free real-time gilt feed with the right cross-origin permissions, and
> any auto-fetch would route a request through a third party (eroding privacy) and would
> often be blocked by the browser anyway. A dated snapshot you can hand-edit keeps the tool
> fully private and offline while staying accurate enough to compare gilts.

---

## Putting it online as a website

Because it's plain HTML/CSS/JS with no build step, hosting is trivial. Good private
options:

* **Netlify Drop** — drag this whole folder onto <https://app.netlify.com/drop>; you get a
  URL in seconds. Add a password under *Site settings → Access control* to keep it private.
* **Cloudflare Pages** or **GitHub Pages** — connect a repo (use a *private* repo and a
  neutral account name) and point it at this folder.
* **Vercel** — `vercel deploy` from this folder.

The pages already include `noindex, nofollow` so search engines won't list the site.
To keep it untraceable to you, use a neutral project/site name and an account that isn't
tied to your real name, and don't add any analytics.

---

## Notes & assumptions

* All figures are **gross of tax** and assume you **buy at the price shown and hold to
  maturity**. Coupons are not assumed to be reinvested, so the simple "total return" can
  differ from the yield to maturity (which does assume reinvestment).
* Gilts are **exempt from UK Capital Gains Tax**; coupon income is taxable as income
  outside an ISA or SIPP.
* Coupon counts are derived from the standard semi-annual gilt schedule.

**For information only — not investment or tax advice. Always confirm the live price with
your broker before dealing.**
