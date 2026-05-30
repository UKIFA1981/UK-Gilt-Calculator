/* =====================================================================
   gilt.js — detail / investment illustration page
   ===================================================================== */
(function () {
  document.getElementById("asof").textContent = fmtDate(SNAPSHOT_DATE);
  document.getElementById("ag-asof").textContent = fmtDate(SNAPSHOT_DATE);

  const ticker = new URLSearchParams(location.search).get("t");
  const base = findGilt(ticker);           // includes any saved overrides
  const original = GILTS.find(g => g.ticker === ticker); // pristine snapshot

  if (!base) {
    document.getElementById("main").innerHTML =
      '<a class="back" href="index.html">‹ All gilts</a><div class="card" style="margin-top:20px"><h2>Gilt not found</h2><p class="hint">That gilt code wasn\'t recognised. <a href="index.html">Return to the list.</a></p></div>';
    return;
  }

  // Header
  document.getElementById("ticker").textContent = base.ticker;
  document.getElementById("name").textContent = base.name;
  document.title = base.name + " — Gilt Explorer";
  document.getElementById("meta").innerHTML =
    `<span>ISIN <b>${base.isin}</b></span>` +
    `<span>Coupon <b>${base.coupon.toFixed(3)}%</b></span>` +
    `<span>Matures <b>${fmtDate(base.maturity)}</b></span>` +
    `<span>First issued <b>${fmtDate(base.issue)}</b></span>`;

  // Inputs
  const $ = id => document.getElementById(id);
  const elAmount = $("amount"), elInfl = $("inflation"), elFee = $("fee"),
        elClean = $("clean"), elDirty = $("dirty");
  elClean.value = base.clean;
  elDirty.value = base.dirty;

  function num(el, fallback) { const v = parseFloat(el.value); return isFinite(v) ? v : fallback; }

  function workingGilt() {
    const clean = num(elClean, base.clean);
    const dirty = num(elDirty, base.dirty);
    return Object.assign({}, base, { clean, dirty, accrued: +(dirty - clean).toFixed(3) });
  }

  function render() {
    const g = workingGilt();
    const amount = Math.max(num(elAmount, 0), 0);
    const inflation = num(elInfl, 3);
    const fee = Math.max(num(elFee, TRADE_FEE), 0);
    const r = illustrate(g, amount, inflation, fee);

    // Stat tiles
    $("s-income").textContent = pct(r.runningYield, 2);
    $("s-gry").textContent = pct(r.gry, 3);
    const capEl = $("s-cap");
    capEl.textContent = signed(r.capReturnPctOfClean, x => x.toFixed(2) + "%");
    capEl.className = "v " + (r.capReturnPctOfClean >= 0 ? "pos" : "neg");
    $("s-real").textContent = pct(r.realYTM, 2);
    $("s-real-infl").textContent = inflation.toFixed(1) + "%";

    $("illusHint").innerHTML =
      `Investing <b>${gbp(amount)}</b> buys about <b>${gbp0(r.nominal)}</b> nominal of this gilt, held to maturity in ${r.years.toFixed(1)} years.`;

    // Key results
    const profitClass = r.netProfit >= 0 ? "pos" : "neg";
    const realClass = r.realProfit >= 0 ? "pos" : "neg";
    $("kv").innerHTML = `
      <tr><td class="k">Amount invested <small>includes ${gbp(r.fee)} trade fee</small></td><td class="v">${gbp(amount)}</td></tr>
      <tr><td class="k">Nominal (face value) bought</td><td class="v">${gbp(r.nominal)}</td></tr>
      <tr><td class="k">Total coupon income <small>${r.nCoupons} payments to maturity</small></td><td class="v">${gbp(r.grossCoupons)}</td></tr>
      <tr><td class="k">Value returned at maturity <small>redeemed at par</small></td><td class="v">${gbp(r.redemption)}</td></tr>
      <tr><td class="k">Capital gain / loss <small>${pct(r.capReturnPctOfClean,2)} on clean cost</small></td><td class="v ${r.capitalGain>=0?'':'neg'}">${signed(r.capitalGain, gbp)}</td></tr>
      <tr class="total"><td class="k">Total profit (before inflation)</td><td class="v ${profitClass}">${signed(r.netProfit, gbp)}</td></tr>
      <tr><td class="k">Total return <small>over ${r.years.toFixed(1)} years · ${pct(r.gry,2)} a year (yield to maturity)</small></td><td class="v ${profitClass}">${signed(r.totalReturnPct, x=>x.toFixed(2)+'%')}</td></tr>
      <tr><td class="k">Real profit <small>after ${inflation.toFixed(1)}% inflation, in today's money</small></td><td class="v ${realClass}">${signed(r.realProfit, gbp)}</td></tr>
      <tr><td class="k">Real total return</td><td class="v ${realClass}">${signed(r.realReturnPct, x=>x.toFixed(2)+'%')}</td></tr>
    `;

    // At a glance
    $("glance").innerHTML = `
      <tr><td class="k">Coupon</td><td class="v">${g.coupon.toFixed(3)}%</td></tr>
      <tr><td class="k">Clean price${g.clean!==original.clean?' <span class="edited-flag">EDITED</span>':''}</td><td class="v">${g.clean.toFixed(2)}</td></tr>
      <tr><td class="k">Dirty price${g.dirty!==original.dirty?' <span class="edited-flag">EDITED</span>':''}</td><td class="v">${g.dirty.toFixed(2)}</td></tr>
      <tr><td class="k">Income yield</td><td class="v">${pct(r.runningYield,2)}</td></tr>
      <tr><td class="k">Gross redemption yield</td><td class="v">${pct(r.gry,3)}</td></tr>
      <tr><td class="k">Time to maturity</td><td class="v">${r.years.toFixed(1)} yrs</td></tr>
      <tr><td class="k">Modified duration</td><td class="v">${g.md.toFixed(2)}</td></tr>
    `;

    // Modified duration hero
    $("md-big").innerHTML = `≈ ${gbp(r.mdMove1pc)} <span>per ${gbp(amount)} · ${g.md.toFixed(2)}%</span>`;
    $("md-line").innerHTML =
      `If market yields <b>rise 1%</b>, this holding's price would fall about <span class="neg2">${gbp(r.mdMove1pc)}</span>. ` +
      `If yields <b>fall 1%</b>, it would rise about <span class="pos2">${gbp(r.mdMove1pc)}</span>. ` +
      `(Held to maturity you still get par — this is the swing if you sell early.)`;
  }

  // Explanations (static)
  $("md-explain").innerHTML = `
    <p><b>Modified duration</b> estimates how much a bond's price moves when its yield changes. This gilt's figure is
       <span class="formula">${base.md.toFixed(2)}</span> meaning a <b>1% (100 basis point)</b> rise in yield implies roughly a
       <b>${base.md.toFixed(2)}% fall</b> in price, and vice-versa.</p>
    <p>It is derived from <b>Macaulay duration</b> — the weighted-average time to receive all the bond's cash flows (coupons and the final £100), where each cash flow is weighted by its present value:</p>
    <span class="formula">Macaulay = Σ ( t × PV(cashflow_t) ) ÷ price</span>
    <p>Modified duration then adjusts for the compounding frequency (gilts pay twice a year):</p>
    <span class="formula">Modified = Macaulay ÷ ( 1 + y/2 )</span>
    <p>where <code>y</code> is the gross redemption yield. The £ figure above simply applies it to your holding:
       <span class="formula">price change ≈ −Modified Duration × yield change × market value</span></p>
    <p>Longer-dated, lower-coupon gilts have higher duration, so they are <b>more volatile</b> when interest-rate
       expectations shift. The Bank of England base rate is the main driver of those expectations, though gilt yields
       are set by the market and don't move exactly one-for-one with the base rate.</p>`;

  $("md-meaning").innerHTML =
    `<b>In plain terms:</b> a higher number means a bumpier ride. It rewards you more if rates fall, and hurts you more if rates rise — ` +
    `but only matters if you sell before maturity. Hold to redemption and you receive £100 per £100 nominal regardless.`;

  $("disclaimer").innerHTML =
    `<b>For information only — not investment or tax advice.</b> Figures are illustrative, assume the gilt is bought at the price shown and held to maturity, and ignore reinvestment of coupons and any dealing costs beyond the fee entered. ` +
    `Gilts are exempt from UK Capital Gains Tax, but coupon income is taxable outside an ISA or SIPP — this tool shows gross figures. ` +
    `Reference prices captured ${fmtDate(SNAPSHOT_DATE)}; markets move continually. Always confirm the live price with your broker before dealing.`;

  // Wire inputs (live recalculation)
  ["input", "change"].forEach(ev =>
    [elAmount, elInfl, elFee, elClean, elDirty].forEach(el => el.addEventListener(ev, render)));

  // Save / reset price overrides (so the main table reflects your edits)
  $("savePrices").addEventListener("click", () => {
    saveOverride(ticker, { clean: num(elClean, base.clean), dirty: num(elDirty, base.dirty) });
    const btn = $("savePrices"); const t = btn.textContent;
    btn.textContent = "Saved ✓"; setTimeout(() => btn.textContent = t, 1400);
  });
  $("resetPrices").addEventListener("click", () => {
    clearOverride(ticker);
    elClean.value = original.clean;
    elDirty.value = original.dirty;
    render();
  });

  render();
})();
