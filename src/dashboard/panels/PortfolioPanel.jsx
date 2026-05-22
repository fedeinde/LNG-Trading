export default function PortfolioPanel({ data }) {
  if (!data) return null;

  return (
    <div>
      <h2>Portfolio Engine</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
