exports.handler = async () => ({
  statusCode: 200,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    production: [
      { region: "US Gulf", oil: 5600000, gas: 72, impact: 69, category: "energy" }
    ]
  })
});
