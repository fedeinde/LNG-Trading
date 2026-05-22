exports.handler = async () => ({
  statusCode: 200,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    zones: [
      { port: "Rotterdam", level: "high", impact: 73, category: "shipping" },
      { port: "Singapore", level: "medium", impact: 61, category: "shipping" }
    ]
  })
});
