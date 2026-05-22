export default function SpreadPanel({ data }) {
  if (!data) return null;

  return (
    <div>
      <h2>Simulation</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
