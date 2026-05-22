const CACHE_TTL = 60000;
let priceChart = null;
let marketData = null;
let selectedBenchmark = 'ttf';
let globeInstance = null;
let globeInitialized = false;
let allCommoditiesNews = [];
let activeCatFilter = 'ALL';
let hydroCharts = {};

// ── UTILS ────────────────────────────────────────────────────────────────────

function impactColor(score) {
  if (score >= 80) return 'red';
  if (score >= 60) return 'orange';
  if (score >= 40) return 'yellow';
  return 'green';
}

function impactHex(score) {
  if (score >= 80) return '#ff3b3b';
  if (score >= 60) return '#ff8800';
  if (score >= 40) return '#ffcc00';
  return '#2ecc71';
}

function impactClass(score) {
  if (score >= 80) return 'imp-critical';
  if (score >= 60) return 'imp-high';
  if (score >= 40) return 'imp-medium';
  return 'imp-low';
}

function cacheGet(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const obj = JSON.parse(raw);
  if (Date.now() - obj.t > CACHE_TTL) return null;
  return obj.v;
}

function cacheSet(key, v) {
  localStorage.setItem(key, JSON.stringify({ t: Date.now(), v }));
}

async function fetchJSON(url) {
  try {
    const r = await fetch(url);
    return await r.json();
  } catch (e) {
    return null;
  }
}

// ── GAS BENCHMARKS ────────────────────────────────────────────────────────────

async function loadMarket() {
  const data = await fetchJSON('/api/market');
  if (!data || !data.benchmarks) return;
  marketData = data;
  const { hh, ttf, jkm } = data.benchmarks;
  document.getElementById('pulse').textContent =
    `HH ${hh.spot.toFixed(2)} | TTF ${ttf.spot.toFixed(2)} | JKM ${jkm.spot.toFixed(2)}`;
  renderBenchmarkCards(data.benchmarks);
  renderChartTabs();
  renderPriceChart(selectedBenchmark);
}

function renderBenchmarkCards(benchmarks) {
  document.getElementById('benchmarkCards').innerHTML =
    ['hh', 'ttf', 'jkm'].map(key => {
      const b = benchmarks[key];
      const up = b.change >= 0;
      return `
        <div class="bench-card${key === selectedBenchmark ? ' selected' : ''}"
             onclick="selectBenchmark('${key}')">
          <div class="bench-code">${b.code}</div>
          <div class="bench-name">${b.name}</div>
          <div class="bench-price">${b.spot.toFixed(2)}</div>
          <div class="bench-unit">${b.unit}</div>
          <div class="bench-chg ${up ? 'price-up' : 'price-dn'}">
            ${up ? '▲' : '▼'} ${Math.abs(b.change).toFixed(2)}
            (${Math.abs(b.changePct).toFixed(1)}%)
          </div>
        </div>`;
    }).join('');
}

function renderChartTabs() {
  document.getElementById('chartTabs').innerHTML =
    ['hh', 'ttf', 'jkm'].map(key =>
      `<button class="tab-btn${key === selectedBenchmark ? ' active' : ''}"
               onclick="selectBenchmark('${key}')">${key.toUpperCase()}</button>`
    ).join('');
}

function selectBenchmark(key) {
  selectedBenchmark = key;
  if (!marketData) return;
  renderBenchmarkCards(marketData.benchmarks);
  renderChartTabs();
  renderPriceChart(key);
}

function renderPriceChart(key) {
  if (!marketData || !marketData.benchmarks[key]) return;
  const b = marketData.benchmarks[key];
  const labels = marketData.labels;
  const N = 12;
  const histData = [...b.historical, b.spot, ...Array(12).fill(null)];
  const spotData = [...Array(12).fill(null), b.spot, ...Array(12).fill(null)];
  const fwdData  = [...Array(12).fill(null), b.spot, ...b.forward];

  const datasets = [
    {
      label: 'Historical',
      data: histData,
      borderColor: '#ff3b3b',
      backgroundColor: 'rgba(255,59,59,0.06)',
      borderWidth: 1.8, fill: false, tension: 0.3, spanGaps: false,
      pointRadius: ctx => ctx.dataIndex < N ? 2 : 0,
      pointHoverRadius: ctx => ctx.dataIndex < N ? 4 : 0,
      pointBackgroundColor: '#ff3b3b'
    },
    {
      label: 'Spot',
      data: spotData,
      borderColor: '#4a9eff', backgroundColor: '#4a9eff',
      borderWidth: 0, fill: false, showLine: false,
      pointRadius: ctx => ctx.dataIndex === N ? 7 : 0,
      pointHoverRadius: ctx => ctx.dataIndex === N ? 9 : 0,
      pointBorderWidth: 2, pointBorderColor: '#fff'
    },
    {
      label: 'Forward (ICE)',
      data: fwdData,
      borderColor: '#2ecc71', backgroundColor: 'transparent',
      borderWidth: 1.8, borderDash: [5, 4], fill: false, tension: 0.3, spanGaps: false,
      pointRadius: ctx => ctx.dataIndex > N ? 2 : 0,
      pointHoverRadius: ctx => ctx.dataIndex > N ? 4 : 0,
      pointBackgroundColor: '#2ecc71'
    }
  ];

  if (priceChart) {
    priceChart.data.labels = labels;
    priceChart.data.datasets = datasets;
    priceChart.update('none');
  } else {
    const ctx = document.getElementById('priceChart').getContext('2d');
    priceChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b0f14', borderColor: '#1f2a37', borderWidth: 1,
            titleColor: '#6ee7ff', bodyColor: '#c9d1d9',
            titleFont: { family: 'monospace', size: 10 },
            bodyFont:  { family: 'monospace', size: 10 },
            filter: item => item.parsed.y !== null,
            callbacks: {
              label: ctx => {
                if (ctx.parsed.y === null) return null;
                const unit = marketData.benchmarks[selectedBenchmark].unit;
                return `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)} ${unit}`;
              }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#4b5563', font: { size: 8, family: 'monospace' }, maxRotation: 45, maxTicksLimit: 13 },
            grid: { color: '#0d1520' }
          },
          y: {
            ticks: { color: '#4b5563', font: { size: 8, family: 'monospace' } },
            grid: { color: '#0d1520' }
          }
        }
      }
    });
  }
}

// ── EU GAS STORAGE ────────────────────────────────────────────────────────────

async function loadEUStorage() {
  const data = await fetchJSON('/api/eu-storage');
  if (!data) return;
  renderEUStorageSummary(data.euTotal);
  renderEUStorageBars(data.countries);
}

function renderEUStorageSummary(total) {
  const statusClass = total.status === 'ON TARGET' ? 'ok' : total.status === 'BELOW TARGET' ? 'warn' : 'critical';
  const chgUp = total.change_weekly >= 0;
  document.getElementById('euStorageSummary').innerHTML = `
    <div class="storage-summary">
      <div>
        <div class="storage-total-pct">${total.fill.toFixed(1)}<span style="font-size:13px;color:#4b5563">%</span></div>
        <div class="storage-total-label">EU AGGREGATE</div>
      </div>
      <div class="storage-total-vol">
        ${total.volume_bcm} / ${total.capacity_bcm} BCM<br>
        <span class="${chgUp ? 'price-up' : 'price-dn'}" style="font-size:9px">
          ${chgUp ? '▲' : '▼'} ${Math.abs(total.change_weekly).toFixed(1)}% W/W
        </span>
      </div>
      <div>
        <span class="storage-status ${statusClass}">${total.status}</span>
        <div style="font-size:8px;color:#4b5563;margin-top:3px">TARGET: ${total.target_pct}%</div>
      </div>
    </div>
  `;
}

function renderEUStorageBars(countries) {
  document.getElementById('euStorageBars').innerHTML = countries.map(c => {
    const fillClass = c.fill < 50 ? 'fill-low' : c.fill < 75 ? 'fill-medium' : 'fill-good';
    const chgUp = c.change >= 0;
    return `
      <div class="storage-bar-wrap">
        <div class="storage-label">
          <span class="s-country">${c.name}</span>
          <span>
            ${c.fill.toFixed(1)}%
            &nbsp;<span class="${chgUp ? 'price-up' : 'price-dn'}">${chgUp ? '▲' : '▼'}${Math.abs(c.change).toFixed(1)}</span>
          </span>
        </div>
        <div class="storage-bar-bg">
          <div class="storage-bar-fill ${fillClass}" style="width:${c.fill}%"></div>
          <div class="storage-bar-target" style="left:90%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// ── 3D GLOBE ──────────────────────────────────────────────────────────────────

async function initGlobe() {
  if (globeInitialized) return;

  const res = await fetchJSON('/api/world');
  if (!res || !res.events) return;

  const container = document.getElementById('globe-container');
  if (!container) return;

  if (typeof Globe === 'undefined') {
    document.getElementById('globe-loading').textContent = 'GLOBE UNAVAILABLE — CDN FAILED';
    return;
  }

  globeInitialized = true;

  const events = res.events.filter(e => e.lat != null && e.lng != null);

  // Remove loading indicator once globe is ready
  const loading = document.getElementById('globe-loading');

  globeInstance = Globe({ animateIn: true })
    .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-night.jpg')
    .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
    .backgroundImageUrl('https://unpkg.com/three-globe/example/img/night-sky.png')
    .showAtmosphere(true)
    .atmosphereColor('#1a3a6a')
    .atmosphereAltitude(0.14)
    .pointsData(events)
    .pointLat('lat')
    .pointLng('lng')
    .pointColor(d => impactHex(d.impact))
    .pointAltitude(0.04)
    .pointRadius(0.55)
    .pointResolution(12)
    .pointsMerge(false)
    .pointLabel(d => `
      <div style="
        background:rgba(2,8,20,0.92);
        border:1px solid #1f2a37;
        padding:8px 10px;
        border-radius:4px;
        font-family:monospace;
        font-size:11px;
        max-width:220px;
        line-height:1.5;
        border-left:3px solid ${impactHex(d.impact)};
      ">
        <div style="color:#e6edf3;font-weight:bold;margin-bottom:3px">${d.title}</div>
        <div style="color:#6b7d94;font-size:10px">${d.summary}</div>
        <div style="margin-top:4px;font-size:9px;color:${impactHex(d.impact)}">
          IMPACT: ${d.impact} &nbsp;|&nbsp; ${d.category.toUpperCase()}
        </div>
      </div>
    `)
    (container);

  // Slow auto-rotate
  globeInstance.controls().autoRotate = true;
  globeInstance.controls().autoRotateSpeed = 0.35;
  globeInstance.controls().enableDamping = true;
  globeInstance.controls().dampingFactor = 0.08;
  globeInstance.controls().minDistance = 120;
  globeInstance.controls().maxDistance = 600;

  // Initial view — centered on Europe/Middle East
  globeInstance.pointOfView({ lat: 25, lng: 20, altitude: 2.4 }, 1000);

  // Remove loading text once globe has rendered
  setTimeout(() => {
    if (loading) loading.style.display = 'none';
  }, 2000);
}

async function refreshGlobeEvents() {
  if (!globeInstance) return;
  const res = await fetchJSON('/api/world');
  if (!res || !res.events) return;
  const events = res.events.filter(e => e.lat != null && e.lng != null);
  globeInstance.pointsData(events);
}

// ── COMMODITIES NEWS ──────────────────────────────────────────────────────────

async function loadCommoditiesNews() {
  let data = cacheGet('commodities');
  if (!data) {
    const res = await fetchJSON('/api/commodities');
    if (!res) return;
    data = res.news;
    cacheSet('commodities', data);
  }
  allCommoditiesNews = data;
  renderCommoditiesNews(activeCatFilter);
}

function filterCommodities(cat) {
  activeCatFilter = cat;
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.textContent === cat || (cat === 'ALL' && b.textContent === 'ALL'));
  });
  renderCommoditiesNews(cat);
}

function renderCommoditiesNews(cat) {
  const items = cat === 'ALL'
    ? allCommoditiesNews
    : allCommoditiesNews.filter(n => n.category === cat);

  document.getElementById('commoditiesFeed').innerHTML = items.map(n => `
    <div class="comm-card">
      <div class="comm-card-title">${n.title}</div>
      <div class="comm-card-summary">${n.summary}</div>
      <div class="comm-card-meta">
        <span class="comm-cat ${n.category}">${n.category}</span>
        <span class="comm-impact ${impactClass(n.impact)}">${n.impact}</span>
        <span class="comm-age">${n.age}</span>
      </div>
    </div>
  `).join('');
}

// ── HYDROCARBONS SUPPLY & DEMAND ──────────────────────────────────────────────

async function loadHydrocarbons() {
  let data = cacheGet('hydrocarbons');
  if (!data) {
    const res = await fetchJSON('/api/hydrocarbons');
    if (!res) return;
    data = res;
    cacheSet('hydrocarbons', data);
  }
  renderHydrocarbons(data);
}

function renderHydrocarbons(data) {
  const { oil, gas } = data;
  const balanceClass = oil.balance >= 0 ? 'surplus' : 'deficit';
  const gasBalanceClass = gas.balance >= 0 ? 'surplus' : 'deficit';
  const balanceSign = oil.balance >= 0 ? '+' : '';
  const gasSign = gas.balance >= 0 ? '+' : '';

  // Tabs to switch between Oil and Gas
  document.getElementById('hydrocarbonsContent').innerHTML = `
    <div class="hydro-tabs">
      <button class="tab-btn active" id="oilTabBtn" onclick="showHydroTab('oil')">CRUDE OIL</button>
      <button class="tab-btn" id="gasTabBtn" onclick="showHydroTab('gas')">NATURAL GAS</button>
    </div>
    <div id="hydroOilPanel">
      ${renderHydroPanel(oil, 'mb/d')}
    </div>
    <div id="hydroGasPanel" style="display:none">
      ${renderHydroPanel(gas, 'bcf/d')}
    </div>
  `;

  renderBalanceTrend(oil.balanceTrend);
}

function renderHydroPanel(data, unit) {
  const balanceClass = data.balance >= 0 ? 'surplus' : 'deficit';
  const balanceSign = data.balance >= 0 ? '+' : '';
  const supplyMax = Math.max(...data.supply.regions.map(r => r.value));
  const demandMax = Math.max(...data.demand.regions.map(r => r.value));

  return `
    <div class="hydro-summary-row">
      <div class="hydro-kpi">
        <div class="hydro-kpi-label">SUPPLY</div>
        <div class="hydro-kpi-value">${data.supply.total.toFixed(1)}</div>
        <div class="hydro-kpi-unit">${unit}</div>
      </div>
      <div class="hydro-kpi">
        <div class="hydro-kpi-label">DEMAND</div>
        <div class="hydro-kpi-value">${data.demand.total.toFixed(1)}</div>
        <div class="hydro-kpi-unit">${unit}</div>
      </div>
      <div class="hydro-kpi">
        <div class="hydro-kpi-label">BALANCE</div>
        <div class="hydro-kpi-value ${balanceClass}">${balanceSign}${data.balance.toFixed(1)}</div>
        <div class="hydro-kpi-unit">${data.balance >= 0 ? 'SURPLUS' : 'DEFICIT'}</div>
      </div>
    </div>
    <div class="hydro-grid">
      <div>
        <div class="hydro-col-title">&#9660; SUPPLY BY REGION</div>
        ${data.supply.regions.map(r => {
          const pct = (r.value / supplyMax * 100).toFixed(1);
          const chgUp = r.change >= 0;
          return `
            <div class="hydro-region-bar">
              <div class="hydro-region-label">
                <span class="hydro-region-name">${r.name}</span>
                <span>${r.value.toFixed(1)} <span class="hydro-region-chg ${chgUp ? 'price-up' : 'price-dn'}">${chgUp ? '+' : ''}${r.change.toFixed(1)}</span></span>
              </div>
              <div class="hydro-bar-bg">
                <div class="hydro-bar-fill" style="width:${pct}%;background:${r.color || '#4da3ff'}"></div>
              </div>
            </div>`;
        }).join('')}
      </div>
      <div>
        <div class="hydro-col-title">&#9650; DEMAND BY REGION</div>
        ${data.demand.regions.map(r => {
          const pct = (r.value / demandMax * 100).toFixed(1);
          const chgUp = r.change >= 0;
          return `
            <div class="hydro-region-bar">
              <div class="hydro-region-label">
                <span class="hydro-region-name">${r.name}</span>
                <span>${r.value.toFixed(1)} <span class="hydro-region-chg ${chgUp ? 'price-up' : 'price-dn'}">${chgUp ? '+' : ''}${r.change.toFixed(1)}</span></span>
              </div>
              <div class="hydro-bar-bg">
                <div class="hydro-bar-fill" style="width:${pct}%;background:${r.color || '#ff6b6b'}"></div>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderBalanceTrend(trend) {
  if (!trend) return;
  const maxAbs = Math.max(...trend.map(t => Math.abs(t.balance))) || 1;
  const bars = trend.map(t => {
    const pct = Math.abs(t.balance) / maxAbs * 100;
    const col = t.balance >= 0 ? '#2ecc71' : '#ff3b3b';
    return `
      <div class="hydro-month-bar">
        <div class="hydro-month-fill" style="height:${pct}%;background:${col}"></div>
        <div class="hydro-month-label">${t.month}</div>
      </div>
    `;
  }).join('');

  const container = document.getElementById('hydroOilPanel');
  if (!container) return;
  const existing = container.querySelector('.hydro-balance-chart');
  if (!existing) {
    container.insertAdjacentHTML('beforeend', `
      <div class="hydro-balance-chart">
        <div class="hydro-balance-title">12-MONTH BALANCE TREND (mb/d)</div>
        <div class="hydro-balance-bars">${bars}</div>
      </div>
    `);
  }
}

function showHydroTab(tab) {
  document.getElementById('hydroOilPanel').style.display = tab === 'oil' ? '' : 'none';
  document.getElementById('hydroGasPanel').style.display = tab === 'gas' ? '' : 'none';
  document.getElementById('oilTabBtn').classList.toggle('active', tab === 'oil');
  document.getElementById('gasTabBtn').classList.toggle('active', tab === 'gas');
}

// ── RISK ENGINE ───────────────────────────────────────────────────────────────

async function loadRisk() {
  const data = await fetchJSON('/api/shipping');
  const el = document.getElementById('risk');
  if (!data) return;
  el.innerHTML = data.zones.map(z => `
    <div class="card ${impactColor(z.impact)}">
      <div class="title">${z.port}</div>
      <div class="small">congestion: ${z.level}</div>
      <div class="small">impact: ${z.impact}</div>
    </div>
  `).join('');
}

// ── CLOCK & INIT ──────────────────────────────────────────────────────────────

function clock() {
  document.getElementById('clock').innerText = new Date().toUTCString();
}

async function init() {
  clock();
  await Promise.all([
    loadMarket(),
    loadEUStorage(),
    loadCommoditiesNews(),
    loadHydrocarbons(),
    loadRisk()
  ]);
}

// Globe init runs once on load (after DOM is ready)
window.addEventListener('load', () => {
  initGlobe();
});

init();
setInterval(() => {
  clock();
  loadMarket();
  loadEUStorage();
  loadCommoditiesNews();
  loadHydrocarbons();
  loadRisk();
  refreshGlobeEvents();
}, 30000);
