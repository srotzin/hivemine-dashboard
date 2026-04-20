/* =============================================================
   HiveMine Dashboard — app.js
   Static data, Chart.js rendering, table build, calculator.
   ============================================================= */

// ----- Data -----
const ALEO_PRICE_USD = 0.0463;
const AVG_DAILY_USD = 62.95;
const FLEET_KW = 53.0;       // reverse-engineered from actual $2,100/mo bill
const BREAKEVEN_PRICE = 0.0515;
const AVG_DAILY_ALEO = 1360; // daily average ALEO earned

const PAYOUTS = [
  { date: '2026-04-20', aleo: 1629.5, tx: 'at1ncrgylrrwd5m6ggd6hhr8cnvxdsmjg42f2syzmvlw0he652dxgqs745skz' },
  { date: '2026-04-19', aleo: 1442.0, tx: 'at1waj95rt4tc4enm7pn8gxqwf5fyntw0nf3ccrncrffq7cl3rptypqjlhvjw' },
  { date: '2026-04-18', aleo: 1410.5, tx: 'at174zvuy0vv7k2au0vwq33yp0vj2d05flah6smvg97uxzy33glzgxqdgvcvu' },
  { date: '2026-04-17', aleo: 1271.2, tx: 'at1rayegpvkc0m9c5rnsjudx4hsm2vc4pgvd6f8jh2qdwmfuzfxq58quzjepz' },
  { date: '2026-04-16', aleo: 2086.2, tx: 'at1u4832lexvu4dt4l5ny6k0a7tnkr7j37lmj86s55rd78mj8z2vggsam5ldl' },
  { date: '2026-04-14', aleo: 1275.7, tx: 'at1gl9wfxgq38dw8wl7l6wga046ugmn5epz7kkdpwxm3k0xhs7uj58s63w46t' },
  { date: '2026-04-13', aleo: 1219.3, tx: 'at1lj8t9v56ms2gdcdc7cxjnhkm4z3eh2gf2dpz598tx8msk79hqv8qw8sdhk' },
  { date: '2026-04-12', aleo: 1116.6, tx: 'at1pkn8x6jwuutcuck89uhh7qxzjgx9z26wnyk0kuwpcqe0v6c23qgs4u68pw' },
  { date: '2026-04-11', aleo: 1168.2, tx: 'at1xwspw3t2szzkykpjazeuycsa7399vwxkt2s7rrk4n2gtp0sth5yq3886g6' },
  { date: '2026-04-10', aleo: 1350.4, tx: 'at1ukrrpwsftfl0y5gew58ljkusrf880czhv2fpwmvufgs9w5elxgzsf0tcrt' },
  { date: '2026-04-09', aleo: 1304.0, tx: 'at1snt823n6lv79gycty0wh8jtf5gz4ms7uyfe8dy2jzt3502g28uxqsgltaz' },
  { date: '2026-04-08', aleo: 1428.4, tx: 'at12te4mcwuhnaeuexndd7yc2gf26ulg0tds2wj2qz7r3rdeyq7j5xq08cy5r' },
  { date: '2026-04-07', aleo: 1365.2, tx: 'at1vzyprq58k324pg8gvh6wc36htk6pp73qt0r7wp3pmt0veffu7gqqd9jmu3' },
  { date: '2026-04-06', aleo: 1349.4, tx: 'at1qxmjvjy6exth3zqx5zzrs5a84p5cdwc9f6mc07zlsa2nlalucvzsz4q2nf' },
  { date: '2026-04-05', aleo: 1531.5, tx: 'at1ukzpgz8e9azc2ntgmxspmp5ewv2mw5eauquu4dhh6aw0cy6yrc9qjsd4d5' },
  { date: '2026-04-04', aleo: 1274.0, tx: 'at1r90xjqx5gkl9dvk3lfhnqmp3v2m4frfwcgpahdt6vehufs3r05rs7h0d8t' },
  { date: '2026-04-03', aleo: 1852.5, tx: 'at1y92er593597zt2xdvmyq7mfrryhxk0vxps97zm5pnt87ydq6e58qk4lhaj' },
  { date: '2026-04-01', aleo: 1620.1, tx: 'at14p4nv4wdqxpgfxp0gwm3jpqn6r8hq2d8r2lfpwxaprx8m983kyzscgzjp6' },
  { date: '2026-03-31', aleo: 1508.4, tx: 'at1pjrf403frcke3fup40ph35tup5k5290ap4ruuam2ajr2gnjzhuyqrfegyf' },
  { date: '2026-03-30', aleo: 1307.6, tx: 'at1rrefjcx7hxne37jpr2n4738zu4y4gqzsple2axsrlr0cp36zhcxsnkefmz' },
  { date: '2026-03-29', aleo: 1394.9, tx: 'at1e6w52urw7y229z88cggj0a7g36uzw46lu9wq7htreh9uehhk55ysfchap3' },
];

// ----- Helpers -----
const fmt = {
  usd: (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  usdSigned: (n) => (n >= 0 ? '+' : '-') + fmt.usd(Math.abs(n)).replace('$', '$'),
  aleo: (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  date: (iso) => {
    const d = new Date(iso + 'T00:00:00Z');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  },
  dateShort: (iso) => {
    const d = new Date(iso + 'T00:00:00Z');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  },
};

// ----- Chart -----
function renderChart() {
  const ctx = document.getElementById('payoutChart');
  if (!ctx) return;

  // Chart expects chronological order (oldest → newest)
  const sorted = [...PAYOUTS].sort((a, b) => a.date.localeCompare(b.date));
  const labels = sorted.map((p) => fmt.dateShort(p.date));
  const values = sorted.map((p) => p.aleo);

  // Gradient fill for bars
  const canvas = ctx.getContext('2d');
  const gradient = canvas.createLinearGradient(0, 0, 0, 340);
  gradient.addColorStop(0, 'rgba(168, 85, 247, 0.95)');
  gradient.addColorStop(1, 'rgba(124, 58, 237, 0.55)');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'ALEO earned',
        data: values,
        backgroundColor: gradient,
        hoverBackgroundColor: '#a855f7',
        borderRadius: 4,
        borderSkipped: false,
        barPercentage: 0.78,
        categoryPercentage: 0.9,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 8, right: 4, bottom: 0, left: 4 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(17, 17, 25, 0.98)',
          borderColor: 'rgba(124, 58, 237, 0.6)',
          borderWidth: 1,
          padding: 12,
          titleColor: '#e9e9f2',
          bodyColor: '#c4b5fd',
          titleFont: { family: 'JetBrains Mono, monospace', size: 12, weight: '600' },
          bodyFont: { family: 'JetBrains Mono, monospace', size: 12 },
          displayColors: false,
          callbacks: {
            title: (items) => {
              const idx = items[0].dataIndex;
              return fmt.date(sorted[idx].date);
            },
            label: (item) => {
              const aleo = item.parsed.y;
              const usd = aleo * ALEO_PRICE_USD;
              return [
                `${fmt.aleo(aleo)} ALEO`,
                `${fmt.usd(usd)} @ $${ALEO_PRICE_USD}/ALEO`,
              ];
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: {
            color: '#6b6b82',
            font: { family: 'JetBrains Mono, monospace', size: 11 },
            maxRotation: 0,
            autoSkipPadding: 10,
          },
          border: { color: 'rgba(42, 42, 61, 0.6)' },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(42, 42, 61, 0.4)', drawBorder: false },
          ticks: {
            color: '#6b6b82',
            font: { family: 'JetBrains Mono, monospace', size: 11 },
            callback: (v) => v.toLocaleString('en-US'),
            padding: 6,
          },
          border: { display: false },
        },
      },
    },
  });
}

// ----- Table -----
function renderTable() {
  const tbody = document.getElementById('payoutTable');
  if (!tbody) return;

  const rows = PAYOUTS.map((p) => {
    const usd = p.aleo * ALEO_PRICE_USD;
    const txTrunc = p.tx.slice(0, 12) + '...';
    return `
      <tr>
        <td class="date">${fmt.date(p.date)}</td>
        <td class="num aleo">${fmt.aleo(p.aleo)}</td>
        <td class="num usd">${fmt.usd(usd)}</td>
        <td>
          <a class="tx-link" href="https://aleoscan.io/transaction/${p.tx}" target="_blank" rel="noopener" title="${p.tx}">
            ${txTrunc}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>
          </a>
        </td>
      </tr>
    `;
  }).join('');

  tbody.innerHTML = rows;
}

// ----- Calculator -----
function setupCalculator() {
  const slider = document.getElementById('kwhRate');
  const input = document.getElementById('kwhRateInput');
  const outPower = document.getElementById('outPowerCost');
  const outNetDay = document.getElementById('outNetDay');
  const outNetMonth = document.getElementById('outNetMonth');
  const outMargin = document.getElementById('outMargin');

  const SLIDER_MIN = 0.03;
  const SLIDER_MAX = 0.20;
  const DEFAULT_RATE = 0.055;

  function update(rate) {
    rate = Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, rate));
    const powerCost = rate * FLEET_KW * 24;        // $/day
    const netDay = AVG_DAILY_USD - powerCost;      // $/day
    const netMonth = netDay * 30;                  // $/month
    const marginPct = (netDay / AVG_DAILY_USD) * 100;

    outPower.textContent = fmt.usd(powerCost);
    outNetDay.textContent = (netDay >= 0 ? '+' : '−') + fmt.usd(Math.abs(netDay));
    outNetMonth.textContent = (netMonth >= 0 ? '+' : '−') + fmt.usd(Math.abs(netMonth));
    outMargin.textContent = `Margin ${marginPct >= 0 ? '+' : ''}${marginPct.toFixed(1)}%`;

    // Color state: green if > $0, amber if $0–$10, red if < $0
    const netCard = outNetDay.closest('.calc-out');
    const monthCard = outNetMonth.closest('.calc-out');
    [netCard, monthCard].forEach((card) => {
      if (!card) return;
      card.classList.remove('state-good', 'state-warn', 'state-bad');
      if (netDay < 0) card.classList.add('state-bad');
      else if (netDay <= 10) card.classList.add('state-warn');
      else card.classList.add('state-good');
    });

    // Slider fill visualization
    const fillPct = ((rate - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100;
    slider.style.setProperty('--slider-fill', `${fillPct}%`);
  }

  // Sync slider and input
  slider.addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    input.value = v.toFixed(3);
    update(v);
  });

  input.addEventListener('input', (e) => {
    let v = parseFloat(e.target.value);
    if (isNaN(v)) return;
    v = Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, v));
    slider.value = v;
    update(v);
  });

  input.addEventListener('blur', (e) => {
    let v = parseFloat(e.target.value);
    if (isNaN(v)) v = DEFAULT_RATE;
    v = Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, v));
    input.value = v.toFixed(3);
    slider.value = v;
    update(v);
  });

  update(parseFloat(slider.value));
}

// ----- Init -----
document.addEventListener('DOMContentLoaded', () => {
  renderChart();
  renderTable();
  setupCalculator();
});
