/* =====================================================================
   UK Conventional Gilts — embedded price snapshot
   ---------------------------------------------------------------------
   SNAPSHOT_DATE : the date these reference prices were captured
   SETTLEMENT    : T+1 settlement date used by the source for yields
   Source of reference prices/yields: end-of-day FTSE / Tradeweb closing
   prices (the official post-2017 gilt reference price administrator),
   as published for non-commercial use.
   All 70 conventional gilts in issue are included.

   To refresh prices later, edit the `clean`, `dirty`, `accrued`, `md`
   and `gry` fields below (or replace the whole array). See README.md.
   Nothing here is fetched live — the tool makes no external calls.
   ===================================================================== */

const SNAPSHOT_DATE = "2026-05-29";
const SETTLEMENT_DATE = "2026-06-01"; // T+1
const TRADE_FEE = 3.99;               // interactive investor flat trade fee (£)

/* Each gilt:
   name    full instrument name
   ticker  DMO / market short code
   isin    ISIN code
   coupon  annual coupon, % of par (paid semi-annually)
   issue   first issue date (YYYY-MM-DD)
   maturity redemption date (YYYY-MM-DD)
   clean   clean price (£ per £100 nominal)
   accrued accrued interest (£ per £100 nominal)
   dirty   dirty price = clean + accrued
   md      modified duration (years)
   gry     gross redemption yield (yield to maturity), %
*/
const GILTS = [
  { name: "4¼% Treasury Gilt 2034", ticker: "TS34", isin: "GB00BQC82C90", coupon: 4.250, issue: "2024-06-12", maturity: "2034-07-31", clean: 97.03, accrued: 1.421, dirty: 98.451, md: 6.70, gry: 4.747 },
  { name: "4⅜% Treasury Gilt 2040", ticker: "TG40", isin: "GB00BQC82D08", coupon: 4.375, issue: "2024-09-04", maturity: "2040-01-31", clean: 92.36, accrued: 1.462, dirty: 93.822, md: 9.86, gry: 5.226 },
  { name: "1½% Treasury Gilt 2047", ticker: "TG47", isin: "GB00BDCHBW80", coupon: 1.500, issue: "2016-09-21", maturity: "2047-07-22", clean: 50.47, accrued: 0.539, dirty: 51.009, md: 15.99, gry: 5.563 },
  { name: "0⅞% Treasury Gilt 2046", ticker: "TG46", isin: "GB00BNNGP775", coupon: 0.875, issue: "2021-01-20", maturity: "2046-01-31", clean: 45.21, accrued: 0.292, dirty: 45.502, md: 16.50, gry: 5.524 },
  { name: "3¼% Treasury Gilt 2044", ticker: "TG44", isin: "GB00B84Z9V04", coupon: 3.250, issue: "2012-10-24", maturity: "2044-01-22", clean: 75.70, accrued: 1.167, dirty: 76.867, md: 12.32, gry: 5.476 },
  { name: "1¼% Treasury Gilt 2041", ticker: "TG41", isin: "GB00BJQWYH73", coupon: 1.250, issue: "2020-01-22", maturity: "2041-10-22", clean: 58.34, accrued: 0.137, dirty: 58.477, md: 13.11, gry: 5.289 },
  { name: "1¾% Treasury Gilt 2049", ticker: "TG49", isin: "GB00BFWFPP71", coupon: 1.750, issue: "2018-09-12", maturity: "2049-01-22", clean: 51.80, accrued: 0.628, dirty: 52.428, md: 16.20, gry: 5.572 },
  { name: "4⅛% Treasury Gilt 2029", ticker: "TS29", isin: "GB00BQC82B83", coupon: 4.125, issue: "2024-05-01", maturity: "2029-07-22", clean: 99.56, accrued: 1.481, dirty: 101.041, md: 2.88, gry: 4.317 },
  { name: "4½% Treasury Gilt 2028", ticker: "TS28", isin: "GB00BMF9LG83", coupon: 4.500, issue: "2023-06-21", maturity: "2028-06-07", clean: 100.53, accrued: -0.074, dirty: 100.456, md: 1.91, gry: 4.265 },
  { name: "3¾% Treasury Gilt 2027", ticker: "TS27", isin: "GB00BPSNB460", coupon: 3.750, issue: "2024-01-11", maturity: "2027-03-07", clean: 99.74, accrued: 0.876, dirty: 100.616, md: 0.74, gry: 4.132 },
  { name: "1¾% Treasury Gilt 2037", ticker: "TG37", isin: "GB00BZB26Y51", coupon: 1.750, issue: "2016-11-09", maturity: "2037-09-07", clean: 72.57, accrued: 0.409, dirty: 72.979, md: 9.75, gry: 5.017 },
  { name: "0⅝% Treasury Gilt 2035", ticker: "TG35", isin: "GB00BMGR2916", coupon: 0.625, issue: "2020-09-09", maturity: "2035-07-31", clean: 69.56, accrued: 0.209, dirty: 69.769, md: 8.62, gry: 4.820 },
  { name: "4⅛% Treasury Gilt 2033", ticker: "T33H", isin: "GB00BVP99780", coupon: 4.125, issue: "2025-10-30", maturity: "2033-03-07", clean: 97.57, accrued: 0.964, dirty: 98.534, md: 5.77, gry: 4.597 },
  { name: "0⅞% Green Gilt 2033", ticker: "TG33", isin: "GB00BM8Z2S21", coupon: 0.875, issue: "2021-09-22", maturity: "2033-07-31", clean: 77.56, accrued: 0.292, dirty: 77.852, md: 6.74, gry: 4.635 },
  { name: "1% Treasury Gilt 2032", ticker: "TG32", isin: "GB00BM8Z2T38", coupon: 1.000, issue: "2021-12-02", maturity: "2032-01-31", clean: 82.99, accrued: 0.334, dirty: 83.324, md: 5.37, gry: 4.471 },
  { name: "0¼% Treasury Gilt 2031", ticker: "TG31", isin: "GB00BMGR2809", coupon: 0.250, issue: "2020-11-13", maturity: "2031-07-31", clean: 81.49, accrued: 0.084, dirty: 81.574, md: 5.02, gry: 4.330 },
  { name: "4% Treasury Gilt 2029", ticker: "T29K", isin: "GB00BVP99566", coupon: 4.000, issue: "2025-10-09", maturity: "2029-05-22", clean: 99.24, accrued: 0.109, dirty: 99.349, md: 2.77, gry: 4.319 },
  { name: "0⅜% Treasury Gilt 2030", ticker: "TG30", isin: "GB00BL68HH02", coupon: 0.375, issue: "2020-05-13", maturity: "2030-10-22", clean: 84.71, accrued: 0.041, dirty: 84.751, md: 4.26, gry: 4.271 },
  { name: "3¾% Treasury Gilt 2038", ticker: "TG38", isin: "GB00BQC4R999", coupon: 3.750, issue: "2022-11-09", maturity: "2038-01-29", clean: 88.78, accrued: 1.274, dirty: 90.054, md: 9.04, gry: 5.095 },
  { name: "1⅛% Treasury Gilt 2039", ticker: "TR39", isin: "GB00BLPK7334", coupon: 1.125, issue: "2021-07-14", maturity: "2039-01-31", clean: 63.55, accrued: 0.376, dirty: 63.926, md: 11.21, gry: 5.120 },
  { name: "4¾% Treasury Stock 2038", ticker: "TR38", isin: "GB00B00NY175", coupon: 4.750, issue: "2004-04-23", maturity: "2038-12-07", clean: 97.16, accrued: -0.078, dirty: 97.082, md: 9.30, gry: 5.122 },
  { name: "4¾% Treasury Gilt 2035", ticker: "T35V", isin: "GB00BTXS1K06", coupon: 4.750, issue: "2025-09-03", maturity: "2035-10-22", clean: 99.50, accrued: 0.519, dirty: 100.024, md: 7.46, gry: 4.873 },
  { name: "0½% Treasury Gilt 2061", ticker: "TG61", isin: "GB00BMBL1D50", coupon: 0.500, issue: "2020-05-20", maturity: "2061-10-22", clean: 24.02, accrued: 0.055, dirty: 24.070, md: 26.80, gry: 5.312 },
  { name: "4⅜% Treasury Gilt 2028", ticker: "TE28", isin: "GB00BSQNRC93", coupon: 4.375, issue: "2024-11-14", maturity: "2028-03-07", clean: 100.26, accrued: 1.022, dirty: 101.282, md: 1.67, gry: 4.263 },
  { name: "4⅞% Treasury Gilt 2036", ticker: "T36N", isin: "GB00BWBR1N39", coupon: 4.875, issue: "2026-04-15", maturity: "2036-07-31", clean: 99.87, accrued: 0.633, dirty: 100.503, md: 7.89, gry: 4.951 },
  { name: "2½% Treasury Gilt 2065", ticker: "TG65", isin: "GB00BYYMZX75", coupon: 2.500, issue: "2015-10-21", maturity: "2065-07-22", clean: 52.75, accrued: 0.898, dirty: 53.648, md: 18.72, gry: 5.494 },
  { name: "4¾% Treasury Gilt 2043", ticker: "TR43", isin: "GB00BPJJKP77", coupon: 4.750, issue: "2023-11-16", maturity: "2043-10-22", clean: 92.95, accrued: 0.519, dirty: 93.469, md: 11.44, gry: 5.451 },
  { name: "0⅞% Treasury Gilt 2029", ticker: "TR29", isin: "GB00BJMHB534", coupon: 0.875, issue: "2019-06-19", maturity: "2029-10-22", clean: 89.61, accrued: 0.096, dirty: 89.706, md: 3.27, gry: 4.236 },
  { name: "6% Treasury Stock 2028", ticker: "TR28", isin: "GB0002404191", coupon: 6.000, issue: "1998-01-29", maturity: "2028-12-07", clean: 104.45, accrued: -0.099, dirty: 104.351, md: 2.33, gry: 4.159 },
  { name: "4¼% Treasury Gilt 2027", ticker: "TR27", isin: "GB00B16NNR78", coupon: 4.250, issue: "2006-09-06", maturity: "2027-12-07", clean: 100.15, accrued: -0.070, dirty: 100.080, md: 1.46, gry: 4.190 },
  { name: "0⅛% Treasury Gilt 2028", ticker: "TN28", isin: "GB00BMBL1G81", coupon: 0.125, issue: "2020-06-12", maturity: "2028-01-31", clean: 93.80, accrued: 0.042, dirty: 93.842, md: 1.63, gry: 4.046 },
  { name: "0⅝% Treasury Gilt 2050", ticker: "TG50", isin: "GB00BMBL1F74", coupon: 0.625, issue: "2020-06-10", maturity: "2050-10-22", clean: 35.00, accrued: 0.068, dirty: 35.068, md: 20.31, gry: 5.569 },
  { name: "1¾% Treasury Gilt 2057", ticker: "TG57", isin: "GB00BD0XH204", coupon: 1.750, issue: "2017-01-25", maturity: "2057-07-22", clean: 44.40, accrued: 0.628, dirty: 45.028, md: 18.92, gry: 5.575 },
  { name: "1½% Green Gilt 2053", ticker: "TG53", isin: "GB00BM8Z2V59", coupon: 1.500, issue: "2021-10-22", maturity: "2053-07-31", clean: 43.48, accrued: 0.501, dirty: 43.981, md: 18.47, gry: 5.632 },
  { name: "1¼% Treasury Gilt 2051", ticker: "T51A", isin: "GB00BLH38158", coupon: 1.250, issue: "2021-04-28", maturity: "2051-07-31", clean: 42.06, accrued: 0.418, dirty: 42.478, md: 18.42, gry: 5.627 },
  { name: "4½% Treasury Gilt 2034", ticker: "TR34", isin: "GB00B52WS153", coupon: 4.500, issue: "2009-06-17", maturity: "2034-09-07", clean: 98.80, accrued: 1.052, dirty: 99.852, md: 6.75, gry: 4.729 },
  { name: "3¼% Treasury Gilt 2033", ticker: "TR33", isin: "GB00BMV7TC88", coupon: 3.250, issue: "2023-01-11", maturity: "2033-01-31", clean: 92.66, accrued: 1.086, dirty: 93.746, md: 5.82, gry: 4.587 },
  { name: "4¼% Treasury Stock 2032", ticker: "TR32", isin: "GB0004893086", coupon: 4.250, issue: "2000-05-25", maturity: "2032-06-07", clean: 99.17, accrued: -0.070, dirty: 99.100, md: 5.25, gry: 4.456 },
  { name: "4¾% Treasury Gilt 2030", ticker: "TR30", isin: "GB00B24FF097", coupon: 4.750, issue: "2007-10-03", maturity: "2030-12-07", clean: 102.03, accrued: -0.078, dirty: 101.952, md: 4.04, gry: 4.291 },
  { name: "0⅜% Treasury Gilt 2026", ticker: "T26A", isin: "GB00BNNGP668", coupon: 0.375, issue: "2021-03-03", maturity: "2026-10-22", clean: 98.72, accrued: 0.041, dirty: 98.761, md: 0.38, gry: 3.731 },
  { name: "4% Treasury Gilt 2063", ticker: "TR63", isin: "GB00BMF9LF76", coupon: 4.000, issue: "2023-05-17", maturity: "2063-10-22", clean: 76.52, accrued: 0.437, dirty: 76.957, md: 16.81, gry: 5.558 },
  { name: "4% Treasury Gilt 2060", ticker: "TR60", isin: "GB00B54QLM75", coupon: 4.000, issue: "2009-10-22", maturity: "2060-01-22", clean: 77.32, accrued: 1.436, dirty: 78.756, md: 15.98, gry: 5.558 },
  { name: "1⅝% Treasury Gilt 2071", ticker: "TG71", isin: "GB00BFMCN652", coupon: 1.625, issue: "2018-05-16", maturity: "2071-10-22", clean: 37.84, accrued: 0.178, dirty: 38.018, md: 21.99, gry: 5.279 },
  { name: "4⅜% Treasury Gilt 2030", ticker: "T30", isin: "GB00BSQNRD01", coupon: 4.375, issue: "2025-01-09", maturity: "2030-03-07", clean: 100.23, accrued: 1.022, dirty: 101.252, md: 3.40, gry: 4.355 },
  { name: "4% Treasury Gilt 2031", ticker: "T31", isin: "GB00BPSNBF73", coupon: 4.000, issue: "2024-02-29", maturity: "2031-10-22", clean: 98.10, accrued: 0.437, dirty: 98.537, md: 4.77, gry: 4.447 },
  { name: "5¼% Treasury Gilt 2041", ticker: "T41F", isin: "GB00BVP99897", coupon: 5.250, issue: "2025-10-15", maturity: "2041-01-31", clean: 100.33, accrued: 1.755, dirty: 102.085, md: 9.98, gry: 5.283 },
  { name: "4⅝% Treasury Gilt 2034", ticker: "T34", isin: "GB00BPJJKN53", coupon: 4.625, issue: "2023-10-12", maturity: "2034-01-31", clean: 99.88, accrued: 1.546, dirty: 101.426, md: 6.30, gry: 4.695 },
  { name: "4⅝% Green Gilt 2037", ticker: "T37H", isin: "GB00BVP99905", coupon: 4.625, issue: "2026-03-11", maturity: "2037-03-07", clean: 97.27, accrued: 1.031, dirty: 98.301, md: 8.28, gry: 5.014 },
  { name: "4½% Treasury Gilt 2035", ticker: "T35", isin: "GB00BT7J0027", coupon: 4.500, issue: "2025-02-12", maturity: "2035-03-07", clean: 98.20, accrued: 1.052, dirty: 99.252, md: 7.08, gry: 4.810 },
  { name: "1⅝% Treasury Gilt 2054", ticker: "TR54", isin: "GB00BJLR0J16", coupon: 1.625, issue: "2019-05-15", maturity: "2054-10-22", clean: 44.43, accrued: 0.178, dirty: 44.608, md: 18.68, gry: 5.601 },
  { name: "4¼% Treasury Gilt 2039", ticker: "T39", isin: "GB00B3KJDS62", coupon: 4.250, issue: "2009-03-05", maturity: "2039-09-07", clean: 91.73, accrued: 0.993, dirty: 92.723, md: 9.76, gry: 5.180 },
  { name: "4¼% Treasury Gilt 2055", ticker: "TR4Q", isin: "GB00B06YGN05", coupon: 4.250, issue: "2005-05-27", maturity: "2055-12-07", clean: 81.63, accrued: -0.070, dirty: 81.560, md: 15.29, gry: 5.594 },
  { name: "1½% Treasury Gilt 2026", ticker: "TG26", isin: "GB00BYZW3G56", coupon: 1.500, issue: "2016-02-18", maturity: "2026-07-22", clean: 99.69, accrued: 0.539, dirty: 100.229, md: 0.14, gry: 3.785 },
  { name: "4¼% Treasury Gilt 2040", ticker: "T40", isin: "GB00B6460505", coupon: 4.250, issue: "2010-06-30", maturity: "2040-12-07", clean: 90.43, accrued: -0.070, dirty: 90.360, md: 10.50, gry: 5.264 },
  { name: "4½% Treasury Gilt 2042", ticker: "T42", isin: "GB00B1VWPJ53", coupon: 4.500, issue: "2007-06-06", maturity: "2042-12-07", clean: 91.15, accrued: -0.074, dirty: 91.076, md: 11.28, gry: 5.381 },
  { name: "3½% Treasury Gilt 2045", ticker: "T45", isin: "GB00BN65R313", coupon: 3.500, issue: "2014-06-25", maturity: "2045-01-22", clean: 77.64, accrued: 1.257, dirty: 78.897, md: 12.55, gry: 5.492 },
  { name: "4¼% Treasury Gilt 2046", ticker: "T46", isin: "GB00B128DP45", coupon: 4.250, issue: "2006-05-12", maturity: "2046-12-07", clean: 85.30, accrued: -0.070, dirty: 85.230, md: 12.93, gry: 5.523 },
  { name: "4¼% Treasury Gilt 2049", ticker: "T49", isin: "GB00B39R3707", coupon: 4.250, issue: "2008-09-03", maturity: "2049-12-07", clean: 83.78, accrued: -0.070, dirty: 83.710, md: 13.85, gry: 5.561 },
  { name: "0½% Treasury Gilt 2029", ticker: "TG29", isin: "GB00BLPK7227", coupon: 0.500, issue: "2021-09-02", maturity: "2029-01-31", clean: 90.89, accrued: 0.167, dirty: 91.057, md: 2.60, gry: 4.182 },
  { name: "1⅝% Treasury Gilt 2028", ticker: "TG28", isin: "GB00BFX0ZL78", coupon: 1.625, issue: "2018-03-16", maturity: "2028-10-22", clean: 94.37, accrued: 0.178, dirty: 94.548, md: 2.31, gry: 4.155 },
  { name: "1¼% Treasury Gilt 2027", ticker: "TG27", isin: "GB00BDRHNP05", coupon: 1.250, issue: "2017-03-15", maturity: "2027-07-22", clean: 96.86, accrued: 0.449, dirty: 97.309, md: 1.11, gry: 4.143 },
  { name: "3½% Treasury Gilt 2068", ticker: "TR68", isin: "GB00BBJNQY21", coupon: 3.500, issue: "2013-06-26", maturity: "2068-07-22", clean: 68.40, accrued: 1.257, dirty: 69.657, md: 17.78, gry: 5.484 },
  { name: "4⅛% Treasury Gilt 2027", ticker: "T27A", isin: "GB00BL6C7720", coupon: 4.125, issue: "2022-10-13", maturity: "2027-01-29", clean: 100.04, accrued: 1.402, dirty: 101.442, md: 0.64, gry: 4.083 },
  { name: "4¼% Treasury Stock 2036", ticker: "T4Q", isin: "GB0032452392", coupon: 4.250, issue: "2003-02-27", maturity: "2036-03-07", clean: 95.42, accrued: 0.993, dirty: 96.413, md: 7.77, gry: 4.902 },
  { name: "3¾% Treasury Gilt 2052", ticker: "T52", isin: "GB00B6RNH572", coupon: 3.750, issue: "2011-09-28", maturity: "2052-07-22", clean: 75.71, accrued: 1.347, dirty: 77.057, md: 14.67, gry: 5.590 },
  { name: "4⅛% Treasury Gilt 2031", ticker: "T31H", isin: "GB00BVP99673", coupon: 4.125, issue: "2025-10-24", maturity: "2031-03-07", clean: 98.98, accrued: 0.964, dirty: 99.944, md: 4.24, gry: 4.412 },
  { name: "4⅜% Treasury Gilt 2054", ticker: "T54", isin: "GB00BPSNBB36", coupon: 4.375, issue: "2024-01-24", maturity: "2054-07-31", clean: 83.51, accrued: 1.462, dirty: 84.972, md: 14.64, gry: 5.614 },
  { name: "3¾% Treasury Gilt 2053", ticker: "T53", isin: "GB00BPCJD997", coupon: 3.750, issue: "2023-01-25", maturity: "2053-10-22", clean: 74.90, accrued: 0.410, dirty: 75.310, md: 15.15, gry: 5.618 },
  { name: "5⅜% Treasury Gilt 2056", ticker: "T56", isin: "GB00BT7J0241", coupon: 5.375, issue: "2025-05-21", maturity: "2056-01-31", clean: 97.92, accrued: 1.797, dirty: 99.717, md: 14.32, gry: 5.593 },
  { name: "1⅛% Treasury Gilt 2073", ticker: "TR73", isin: "GB00BLBDX619", coupon: 1.125, issue: "2022-02-09", maturity: "2073-10-22", clean: 29.42, accrued: 0.123, dirty: 29.543, md: 24.54, gry: 5.137 }
];

// Expose for module / non-module use
if (typeof module !== "undefined" && module.exports) {
  module.exports = { GILTS, SNAPSHOT_DATE, SETTLEMENT_DATE, TRADE_FEE };
}
