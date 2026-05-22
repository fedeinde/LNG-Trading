exports.handler = async () => {
  const now = new Date();

  // Deterministic but time-varying seed for subtle price jitter
  function jitter(seed) {
    const h = now.getUTCHours() * 60 + now.getUTCMinutes();
    let n = Math.imul((seed + h) ^ ((seed + h) >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function ago(hours) {
    if (hours < 1) return `${Math.round(hours * 60)}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${Math.round(hours / 24)}d ago`;
  }

  const news = [
    {
      title: "OPEC+ confirms extended production cuts through Q4",
      summary: "Saudi Arabia and Russia jointly confirm voluntary 1.3 mb/d curtailment. Next JMMC review set for October.",
      category: "OIL",
      impact: 88,
      age: ago(2),
      source: "OPEC Secretariat"
    },
    {
      title: "US sanctions expand to Russian Arctic LNG-2 project",
      summary: "Treasury Dept adds Novatek Arctic LNG-2 to SDN list, affecting ~19.8 bcm annual nameplate capacity.",
      category: "GEOPOLITICS",
      impact: 91,
      age: ago(4),
      source: "US Treasury / OFAC"
    },
    {
      title: "LNG spot market tightens ahead of European winter",
      summary: "Asia spot LNG at 6-month high as European buyers compete for Q4 cargoes. JKM-TTF spread narrows.",
      category: "GAS",
      impact: 84,
      age: ago(1),
      source: "ICE / Platts"
    },
    {
      title: "China PMI beats at 51.2 — commodity demand signal",
      summary: "Manufacturing expansion above consensus. Industrial metals and energy demand outlook revised upward for H2.",
      category: "MACRO",
      impact: 76,
      age: ago(6),
      source: "NBS China"
    },
    {
      title: "EU CBAM Phase 2 targets steel, aluminum, fertilizers",
      summary: "Carbon border adjustment fees take effect Q1 2026. Affects $42B of commodity imports from 7 key partners.",
      category: "POLICY",
      impact: 68,
      age: ago(8),
      source: "European Commission"
    },
    {
      title: "Brent-WTI spread widens to $5.80 on Cushing stocks",
      summary: "Pipeline bottleneck at Cushing delivery point pressures WTI. North Sea cargo availability tight.",
      category: "OIL",
      impact: 57,
      age: ago(1),
      source: "ICE / NYMEX"
    },
    {
      title: "Ukraine Black Sea grain corridor incident",
      summary: "Russian naval activity near Ukrainian ports. Wheat futures +4.2%, corn +2.8%. 14 vessels delayed.",
      category: "AGRI",
      impact: 82,
      age: ago(12),
      source: "USDA / Reuters"
    },
    {
      title: "Fed holds rates, dollar weakens vs commodity bloc",
      summary: "FOMC maintains 5.25-5.50% target. AUD, CAD, NOK strengthening. Oil priced in softer USD.",
      category: "MACRO",
      impact: 70,
      age: ago(5),
      source: "Federal Reserve"
    },
    {
      title: "Copper breaks $11,000/t on EV supply deficit forecast",
      summary: "LME copper at record. Chile smelter strike enters week 3. CRU forecasts 400 kt deficit through 2026.",
      category: "METALS",
      impact: 73,
      age: ago(3),
      source: "LME / CRU Group"
    },
    {
      title: "IEA revises oil demand growth to +1.1 mb/d for 2025",
      summary: "Downward revision from +1.3 mb/d reflects slower non-OECD growth. OECD demand expected flat.",
      category: "OIL",
      impact: 65,
      age: ago(18),
      source: "IEA Monthly Oil Report"
    },
    {
      title: "German energy-intensive industry output -3.2% YoY",
      summary: "Chemicals, steel, paper sectors contract. High gas costs cited as primary factor. EU competitiveness concern.",
      category: "DEMAND",
      impact: 60,
      age: ago(24),
      source: "Destatis / Eurostat"
    },
    {
      title: "TTF winter premium extends to €12/MWh over summer",
      summary: "Oct-Mar forward strip trading at significant premium as storage trajectory remains below target pace.",
      category: "GAS",
      impact: 79,
      age: ago(2),
      source: "ICE Endex"
    }
  ];

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ news, updated: now.toISOString() })
  };
};
