exports.handler = async () => {
  const now = new Date();
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function label(yr, mo) {
    return `${MONTHS[mo]}'${String(yr).slice(2)}`;
  }

  // Deterministic pseudo-random by seed (consistent per month)
  function hash(n) {
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  // Price for given month: base + seasonal peak in winter (month 0=Jan) + noise
  function monthPrice(base, seasonalAmp, noiseAmp, seedOffset, year, month) {
    const seasonal = seasonalAmp * Math.cos(month * Math.PI / 6);
    const noise = (hash(year * 12 + month + seedOffset) - 0.5) * noiseAmp;
    return Math.max(0.01, +((base + seasonal + noise).toFixed(2)));
  }

  // Build 25 labels: 12 historical + 1 spot (current) + 12 forward
  const labels = [];
  for (let offset = -12; offset <= 12; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    labels.push(label(d.getFullYear(), d.getMonth()));
  }

  // Generate prices for all 25 months (forward uses different seed for realism)
  function buildSeries(base, sAmp, nAmp) {
    const hist = [], fwd = [];
    for (let offset = -12; offset <= -1; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      hist.push(monthPrice(base, sAmp, nAmp, 0, d.getFullYear(), d.getMonth()));
    }
    const spot = monthPrice(base, sAmp, nAmp * 0.4, 0, now.getFullYear(), now.getMonth());
    for (let offset = 1; offset <= 12; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      fwd.push(monthPrice(base, sAmp * 0.85, nAmp * 0.55, 7777, d.getFullYear(), d.getMonth()));
    }
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prev = monthPrice(base, sAmp, nAmp * 0.4, 0, prevMonth.getFullYear(), prevMonth.getMonth());
    const change = +((spot - prev).toFixed(2));
    const changePct = +((change / prev) * 100).toFixed(2);
    return { spot, change, changePct, historical: hist, forward: fwd };
  }

  const hh  = buildSeries(2.8,  0.8,  0.5);   // Henry Hub: ~$2-4/MMBtu
  const ttf = buildSeries(38,   12,   5);      // TTF: ~€25-55/MWh
  const jkm = buildSeries(13,    4,   2);      // JKM: ~$9-18/MMBtu

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ttf: ttf.spot.toFixed(1),
      power: "112.5",
      sentiment: "volatile",
      labels,
      benchmarks: {
        hh:  { name: "Henry Hub", code: "HH",  unit: "$/MMBtu", ...hh  },
        ttf: { name: "TTF Gas",   code: "TTF", unit: "€/MWh",   ...ttf },
        jkm: { name: "JKM LNG",  code: "JKM", unit: "$/MMBtu", ...jkm }
      }
    })
  };
};
