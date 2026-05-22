exports.handler = async () => {
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      events: [
        {
          lat: 26.5, lng: 56.3,
          title: "Strait of Hormuz shipping disruption",
          summary: "LNG carriers rerouting due to naval escalation. 21% of global LNG transit affected.",
          impact: 92,
          category: "geopolitics"
        },
        {
          lat: 52.1, lng: 5.3,
          title: "EU gas storage draw above seasonal norm",
          summary: "Winter demand model revised upward. EU storage 8% below 5-year average.",
          impact: 78,
          category: "energy"
        },
        {
          lat: 29.7, lng: -94.8,
          title: "US Gulf production maintenance outage",
          summary: "Temporary supply tightening expected. 280 kbpd offline through month-end.",
          impact: 66,
          category: "energy"
        },
        {
          lat: 31.2, lng: 121.4,
          title: "China LNG spot buying accelerates",
          summary: "CNOOC and Sinopec placing record spot cargoes ahead of winter restocking.",
          impact: 80,
          category: "trade"
        },
        {
          lat: 59.9, lng: 30.3,
          title: "Russian TurkStream flow irregularities",
          summary: "Pipeline pressure fluctuations detected. Southern Europe supply risk elevated.",
          impact: 85,
          category: "geopolitics"
        },
        {
          lat: -8.8, lng: 13.2,
          title: "Angola Block 32 mechanical failure",
          summary: "Offshore platform offline. ~180 kbpd crude reduction estimated 3-week duration.",
          impact: 70,
          category: "energy"
        },
        {
          lat: 25.3, lng: 51.5,
          title: "Qatar North Field expansion delay",
          summary: "Contractor dispute pushes LNG expansion timeline by 6 months to Q3 2026.",
          impact: 68,
          category: "energy"
        },
        {
          lat: 36.2, lng: 37.1,
          title: "Syria transit route uncertainty",
          summary: "Post-conflict infrastructure assessment ongoing. Pipeline corridor status unclear.",
          impact: 55,
          category: "geopolitics"
        },
        {
          lat: -23.5, lng: -46.6,
          title: "Brazil pre-salt output record",
          summary: "Petrobras hits 3.2 mb/d milestone. Santos Basin volume expected to hold through H2.",
          impact: 42,
          category: "energy"
        },
        {
          lat: 57.2, lng: 65.5,
          title: "Urals crude discount widens to $14",
          summary: "Western sanctions tighten enforcement. Shadow fleet insurance costs rising.",
          impact: 75,
          category: "trade"
        },
        {
          lat: 36.8, lng: 10.2,
          title: "Tunisia energy corridor negotiations",
          summary: "Trans-Mediterranean pipeline capacity talks between EU and North Africa stalled.",
          impact: 48,
          category: "policy"
        },
        {
          lat: -33.9, lng: 18.4,
          title: "South Africa refinery restart",
          summary: "Engen Cape Town refinery back online after 14-week turnaround. Sub-Saharan supply eases.",
          impact: 38,
          category: "energy"
        }
      ]
    })
  };
};
