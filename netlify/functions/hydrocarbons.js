exports.handler = async () => {
  const now = new Date();
  const month = now.getMonth();

  // Seasonal demand adjustment: peaks in winter (0,1,11) and summer (6,7)
  function seasonal(base, amp) {
    return +(base + amp * Math.cos((month - 1) * Math.PI / 6)).toFixed(1);
  }

  const supply = {
    total: 102.8,
    unit: "mb/d",
    regions: [
      { name: "Middle East",   value: seasonal(31.5, -0.8),  change: -0.8, color: "#f97316" },
      { name: "North America", value: seasonal(24.6,  0.4),  change: +0.5, color: "#4da3ff" },
      { name: "Russia / FSU",  value: seasonal(13.1, -0.5),  change: -1.2, color: "#a78bfa" },
      { name: "South America", value: seasonal( 8.5,  0.2),  change: +0.2, color: "#2ecc71" },
      { name: "Africa",        value: seasonal( 7.0, -0.2),  change: -0.3, color: "#ffd166" },
      { name: "Asia Pacific",  value: seasonal( 4.2,  0.1),  change: -0.1, color: "#34d399" },
      { name: "Other Europe",  value: seasonal( 3.0,  0.0),  change: -0.2, color: "#8aa5c7" },
      { name: "Other",         value: seasonal(10.9,  0.0),  change: +0.1, color: "#6366f1" }
    ]
  };
  supply.total = +supply.regions.reduce((s, r) => s + r.value, 0).toFixed(1);

  const demand = {
    total: 100.1,
    unit: "mb/d",
    regions: [
      { name: "Asia Pacific",  value: seasonal(38.1,  1.2),  change: +1.2, color: "#ff6b6b" },
      { name: "North America", value: seasonal(23.4,  0.3),  change: +0.1, color: "#4da3ff" },
      { name: "Europe",        value: seasonal(14.2, -0.8),  change: -0.5, color: "#34d399" },
      { name: "Middle East",   value: seasonal( 9.9,  0.6),  change: +0.3, color: "#ffd166" },
      { name: "Africa",        value: seasonal( 4.6,  0.1),  change: +0.2, color: "#f97316" },
      { name: "Other Americas",value: seasonal( 6.8,  0.1),  change: +0.1, color: "#a78bfa" },
      { name: "Other",         value: seasonal( 3.1,  0.0),  change: +0.0, color: "#8aa5c7" }
    ]
  };
  demand.total = +demand.regions.reduce((s, r) => s + r.value, 0).toFixed(1);

  const balance = +(supply.total - demand.total).toFixed(1);

  // Monthly balance trend (last 12 months)
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const balanceTrend = months.map((m, i) => {
    const sup = 102.8 + Math.sin(i * Math.PI / 6) * 0.8;
    const dem = 100.5 + Math.cos(i * Math.PI / 6) * 2.1;
    return { month: m, balance: +(sup - dem).toFixed(1) };
  });

  // Natural gas supply/demand (bcf/d)
  const gasSupply = {
    total: 412.0,
    unit: "bcf/d",
    regions: [
      { name: "North America", value: 118.4, change: +2.1 },
      { name: "Russia / FSU",  value:  82.1, change: -4.2 },
      { name: "Middle East",   value:  75.3, change: +0.8 },
      { name: "Asia Pacific",  value:  56.8, change: +1.1 },
      { name: "Africa",        value:  24.6, change: -0.3 },
      { name: "Europe",        value:  19.4, change: -1.2 },
      { name: "Other",         value:  35.4, change: +0.2 }
    ]
  };

  const gasDemand = {
    total: 408.5,
    unit: "bcf/d",
    regions: [
      { name: "Asia Pacific",  value: 138.2, change: +3.8 },
      { name: "North America", value: 102.4, change: +0.5 },
      { name: "Europe",        value:  74.1, change: -3.2 },
      { name: "Middle East",   value:  48.7, change: +1.1 },
      { name: "Other",         value:  45.1, change: +0.3 }
    ]
  };

  const gasBalance = +(gasSupply.total - gasDemand.total).toFixed(1);

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      updated: now.toISOString(),
      oil: { supply, demand, balance, balanceTrend },
      gas: { supply: gasSupply, demand: gasDemand, balance: gasBalance }
    })
  };
};
