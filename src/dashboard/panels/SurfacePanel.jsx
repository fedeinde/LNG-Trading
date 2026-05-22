export default function SurfacePanel({ data }) {
  if (!data) return null;

  return (
    <div>
      <h2>Vol Surface</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
