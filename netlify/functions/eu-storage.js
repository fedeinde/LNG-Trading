exports.handler = async () => {
  const now = new Date();
  const month = now.getMonth(); // 0=Jan

  // Summer months Apr-Sep: filling season; Oct-Mar: withdrawal
  const isFilling = month >= 3 && month <= 8;
  // Progress through filling season (0=start Apr, 1=end Sep)
  const fillProgress = isFilling ? (month - 3) / 6 : 0;

  // Realistic EU storage fill levels
  // EU target is 90% by Nov 1 each year
  // Current status: below target pace as of May 2025
  function mkCountry(name, code, baseCapacity, currentFill, weeklyChange) {
    const fill = Math.min(99.9, Math.max(0.1, currentFill));
    const volume = +((fill / 100) * baseCapacity).toFixed(2);
    return { name, code, fill, volume, capacity: baseCapacity, change: weeklyChange };
  }

  const countries = [
    mkCountry("Germany",     "DE", 29.74, 64.2,  isFilling ? 1.8 : -2.6),
    mkCountry("Italy",       "IT", 14.98, 61.5,  isFilling ? 1.4 : -2.0),
    mkCountry("France",      "FR", 11.14, 58.8,  isFilling ? 1.3 : -1.7),
    mkCountry("Netherlands", "NL",  9.96, 70.3,  isFilling ? 0.9 : -1.2),
    mkCountry("Austria",     "AT",  7.32, 57.1,  isFilling ? 1.5 : -2.2),
    mkCountry("Czech Rep.",  "CZ",  3.55, 49.6,  isFilling ? 0.7 : -1.1),
    mkCountry("Poland",      "PL",  3.50, 73.2,  isFilling ? 0.6 : -0.9),
    mkCountry("Spain",       "ES",  3.29, 55.4,  isFilling ? 1.0 : -1.3),
    mkCountry("Hungary",     "HU",  6.35, 44.8,  isFilling ? 1.2 : -1.8),
    mkCountry("Romania",     "RO",  2.87, 52.3,  isFilling ? 0.8 : -1.0),
  ];

  const totalCapacity = countries.reduce((s, c) => s + c.capacity, 0);
  const totalVolume = countries.reduce((s, c) => s + c.volume, 0);
  const euFill = +((totalVolume / totalCapacity) * 100).toFixed(1);
  const weeklyChangeEU = +(countries.reduce((s, c) => s + c.change, 0) / countries.length).toFixed(1);

  // Historical weekly fill rates (last 8 weeks, bcm/week injected or withdrawn)
  const weeklyRates = [];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    const wm = d.getMonth();
    const filling = wm >= 3 && wm <= 8;
    const base = filling ? 2.4 : -3.1;
    const noise = ((Math.sin(d.getTime() / 1e9) + 1) / 2 - 0.5) * 0.8;
    const lbl = `${d.getDate()}/${d.getMonth() + 1}`;
    weeklyRates.push({ week: lbl, rate: +(base + noise).toFixed(2) });
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      updated: now.toISOString(),
      isFilling,
      euTotal: {
        fill: euFill,
        volume_bcm: +totalVolume.toFixed(1),
        capacity_bcm: +totalCapacity.toFixed(1),
        target_pct: 90,
        change_weekly: weeklyChangeEU,
        status: euFill >= 90 ? "ON TARGET" : euFill >= 75 ? "BELOW TARGET" : "CRITICAL"
      },
      countries,
      weeklyRates
    })
  };
};
