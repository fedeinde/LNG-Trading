export default function RiskPanel({ data }) {
  if (!data) return null;

  return (
    <div>
      <h2>Risk Engine</h2>

      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <h3>{k}</h3>
          <p>VaR 95: {v.p5?.toFixed(3)}</p>
          <p>CVaR: {v.cvar95?.toFixed(3)}</p>
          <p>Vol: {v.vol?.toFixed(3)}</p>
        </div>
      ))}
    </div>
  );
}
