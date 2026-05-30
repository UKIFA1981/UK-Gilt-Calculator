/* =====================================================================
   calc.js — shared maths, formatting and price-override helpers
   Used by both the table page and the gilt detail page.
   ===================================================================== */

/* ---------- Price overrides (user-edited clean/dirty prices) ----------
   Stored locally in the browser only. Never transmitted anywhere.        */
const OVERRIDE_KEY = "giltPriceOverrides.v1";

function loadOverrides() {
  try { return JSON.parse(localStorage.getItem(OVERRIDE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveOverride(ticker, patch) {
  const all = loadOverrides();
  all[ticker] = Object.assign({}, all[ticker], patch);
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify(all));
}
function clearOverride(ticker) {
  const all = loadOverrides();
  delete all[ticker];
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify(all));
}
/* Return a gilt with any saved price overrides applied. */
function withOverrides(g) {
  const o = loadOverrides()[g.ticker];
  if (!o) return Object.assign({}, g, { _edited: false });
  const merged = Object.assign({}, g);
  if (o.clean != null) merged.clean = o.clean;
  if (o.dirty != null) merged.dirty = o.dirty;
  // keep accrued consistent if both prices supplied
  if (o.clean != null && o.dirty != null) merged.accrued = +(o.dirty - o.clean).toFixed(3);
  merged._edited = true;
  return merged;
}
function getGiltsWithOverrides() { return GILTS.map(withOverrides); }
function findGilt(ticker) {
  const g = GILTS.find(x => x.ticker === ticker);
  return g ? withOverrides(g) : null;
}

/* ---------- Derived measures ---------- */
// Income (running) yield = annual coupon / clean price.
function incomeYield(g) { return g.coupon / g.clean * 100; }

// Maturity band for filtering.
function maturityBand(g) {
  const y = yearsToMaturity(g.maturity);
  if (y < 7) return "short";
  if (y < 15) return "medium";
  return "long";
}

/* ---------- Dates ---------- */
function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); }
function yearsToMaturity(maturity, from) {
  const a = from ? parseDate(from) : parseDate(SETTLEMENT_DATE);
  const b = parseDate(maturity);
  return (b - a) / (365.25 * 24 * 3600 * 1000);
}
function addMonthsUTC(date, n) {
  const d = new Date(date.getTime());
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + n);
  // guard against month overflow (e.g. 31st)
  if (d.getUTCDate() < day) d.setUTCDate(0);
  return d;
}
// Count semi-annual coupons still to be received between settlement and maturity (inclusive of maturity coupon).
function remainingCoupons(maturity, settlement) {
  const s = parseDate(settlement || SETTLEMENT_DATE);
  let d = parseDate(maturity);
  let n = 0;
  while (d > s) { n++; d = addMonthsUTC(d, -6); }
  return n;
}
function fmtDate(s) {
  const d = parseDate(s);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/* ---------- Formatting ---------- */
function gbp(x, dp) {
  dp = dp == null ? 2 : dp;
  const sign = x < 0 ? "-" : "";
  return sign + "£" + Math.abs(x).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
}
function gbp0(x) { return gbp(x, 0); }
function pct(x, dp) { dp = dp == null ? 2 : dp; return x.toFixed(dp) + "%"; }
function signed(x, fn) { return (x >= 0 ? "+" : "") + fn(x); }

/* ---------- Core investment illustration ----------
   amount    : total cash the investor commits (£), inclusive of the trade fee
   inflation : annual inflation assumption (%)
   fee       : platform trade fee (£)
   Held to maturity. All figures gross of tax (gilts are CGT-exempt; coupons
   are taxable as income outside an ISA/SIPP — see notes in the UI).         */
function illustrate(g, amount, inflation, fee) {
  const F = fee == null ? TRADE_FEE : fee;
  const infl = inflation / 100;

  const cashForBonds = Math.max(amount - F, 0);
  const nominal = cashForBonds / g.dirty * 100;          // £ face value purchased
  const cleanCost = nominal * g.clean / 100;
  const accruedCost = nominal * g.accrued / 100;

  const years = yearsToMaturity(g.maturity);
  const annualCoupon = nominal * g.coupon / 100;
  const nCoupons = remainingCoupons(g.maturity);
  const grossCoupons = nCoupons * annualCoupon / 2;
  const netIncome = grossCoupons - accruedCost;          // accrued is prepaid interest, returned at first coupon

  const redemption = nominal;                            // par: £100 per £100 face
  const capitalGain = redemption - cleanCost;            // vs clean purchase cost

  const totalProceeds = redemption + grossCoupons;       // cash received over the life
  const netProfit = totalProceeds - amount;              // after the £fee and accrued
  const totalReturnPct = netProfit / amount * 100;
  const annualisedPct = years > 0 ? (Math.pow(totalProceeds / amount, 1 / years) - 1) * 100 : 0;

  // Real (inflation-adjusted) terms
  const realProceeds = totalProceeds / Math.pow(1 + infl, years);
  const realProfit = realProceeds - amount;
  const realReturnPct = realProfit / amount * 100;
  const realYTM = ((1 + g.gry / 100) / (1 + infl) - 1) * 100;

  // Yields
  const runningYield = incomeYield(g);
  const capReturnPctOfClean = (100 - g.clean) / g.clean * 100;

  // Modified duration: price impact of a 1% (100bp) yield move on the clean market value
  const mdMove1pc = g.md * 0.01 * cleanCost;

  return {
    fee: F, years, nominal, cashForBonds,
    cleanCost, accruedCost,
    annualCoupon, nCoupons, grossCoupons, netIncome,
    redemption, capitalGain, capReturnPctOfClean,
    runningYield, gry: g.gry,
    totalProceeds, netProfit, totalReturnPct, annualisedPct,
    realProceeds, realProfit, realReturnPct, realYTM, inflation,
    mdMove1pc, md: g.md
  };
}
