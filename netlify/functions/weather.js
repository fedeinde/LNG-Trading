exports.handler = async () => ({
  statusCode: 200,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    alerts: [
      { region: "Texas", type: "heatwave", impact: 84, category: "weather" },
      { region: "Europe", type: "cold snap risk", impact: 71, category: "weather" }
    ]
  })
});
