/* =====================================================================
   main.js — table page: render, sort, filter, search
   ===================================================================== */
(function () {
  document.getElementById("asof").textContent = fmtDate(SNAPSHOT_DATE);

  // Column definitions. `val` returns the sortable value; `cell` returns HTML.
  const COLS = [
    { key: "name", label: "Gilt", align: "l",
      val: g => g.name,
      cell: g => `<div class="gname">${g.name}${g._edited ? '<span class="edited-flag">EDITED</span>' : ''}</div>
                  <div class="gsub">${g.isin}</div>` },
    { key: "ticker", label: "Ticker", align: "l",
      val: g => g.ticker,
      cell: g => `<span class="ticker-chip">${g.ticker}</span>` },
    { key: "clean", label: "Clean Price", align: "r",
      val: g => g.clean,
      cell: g => `<span class="num-strong">${g.clean.toFixed(2)}</span>` },
    { key: "dirty", label: "Dirty Price", align: "r",
      val: g => g.dirty,
      cell: g => `<span class="muted">${g.dirty.toFixed(2)}</span>` },
    { key: "income", label: "Income Yield", align: "r",
      val: g => incomeYield(g),
      cell: g => `${incomeYield(g).toFixed(2)}%` },
    { key: "gry", label: "Gross Red. Yield", align: "r",
      val: g => g.gry,
      cell: g => `<span class="yield-hi">${g.gry.toFixed(3)}%</span>` },
    { key: "maturity", label: "Maturity", align: "r",
      val: g => parseDate(g.maturity).getTime(),
      cell: g => fmtDate(g.maturity) },
    { key: "md", label: "Mod. Duration", align: "r",
      val: g => g.md,
      cell: g => `${g.md.toFixed(2)}` },
  ];

  let sortKey = "maturity";
  let sortDir = 1; // 1 asc, -1 desc
  let band = "all";
  let query = "";

  const headEl = document.getElementById("head");
  const rowsEl = document.getElementById("rows");
  const countEl = document.getElementById("count");

  function renderHead() {
    headEl.innerHTML = COLS.map(c => {
      const sorted = c.key === sortKey;
      const arrow = sorted ? (sortDir === 1 ? "▲" : "▼") : "";
      return `<th class="${c.align === "l" ? "l" : ""} ${sorted ? "sorted" : ""}" data-key="${c.key}">
                ${c.label}<span class="arrow">${arrow}</span>
              </th>`;
    }).join("") + `<th></th>`;
    headEl.querySelectorAll("th[data-key]").forEach(th => {
      th.addEventListener("click", () => {
        const k = th.dataset.key;
        if (k === sortKey) sortDir *= -1;
        else { sortKey = k; sortDir = (k === "name" || k === "ticker") ? 1 : 1; }
        render();
      });
    });
  }

  function currentList() {
    let list = getGiltsWithOverrides();
    if (band !== "all") list = list.filter(g => maturityBand(g) === band);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.ticker.toLowerCase().includes(q) ||
        g.isin.toLowerCase().includes(q) ||
        g.maturity.includes(q));
    }
    const col = COLS.find(c => c.key === sortKey);
    list.sort((a, b) => {
      const va = col.val(a), vb = col.val(b);
      if (va < vb) return -1 * sortDir;
      if (va > vb) return 1 * sortDir;
      return 0;
    });
    return list;
  }

  function render() {
    renderHead();
    const list = currentList();
    rowsEl.innerHTML = list.map(g => `
      <tr data-t="${g.ticker}">
        ${COLS.map(c => `<td class="${c.align === "l" ? "l" : ""}">${c.cell(g)}</td>`).join("")}
        <td class="r"><span class="chevron">›</span></td>
      </tr>`).join("");
    rowsEl.querySelectorAll("tr").forEach(tr => {
      tr.addEventListener("click", () => { location.href = "gilt.html?t=" + encodeURIComponent(tr.dataset.t); });
    });
    countEl.textContent = `${list.length} of ${GILTS.length} gilts`;
  }

  // Filters
  document.getElementById("maturityFilter").addEventListener("click", e => {
    const b = e.target.dataset.band;
    if (!b) return;
    band = b;
    document.querySelectorAll("#maturityFilter button").forEach(x => x.classList.toggle("active", x.dataset.band === b));
    render();
  });
  document.getElementById("search").addEventListener("input", e => { query = e.target.value.trim(); render(); });

  document.getElementById("notes").innerHTML =
    `Reference prices and yields captured ${fmtDate(SNAPSHOT_DATE)} (settlement ${fmtDate(SETTLEMENT_DATE)}), ` +
    `sourced from end-of-day FTSE / Tradeweb gilt closing prices. <b>Income Yield</b> = annual coupon ÷ clean price. ` +
    `<b>Gross Redemption Yield</b> is the yield to maturity. Prices move continuously when markets are open — ` +
    `treat these as a recent snapshot and edit any price on a gilt's own page if you have a fresher quote. ` +
    `For information only; not investment advice.`;

  render();
})();
