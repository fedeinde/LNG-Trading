import { useEffect, useState } from "react";
import RiskPanel from "./dashboard/panels/RiskPanel";
import SurfacePanel from "./dashboard/panels/SurfacePanel";
import SpreadPanel from "./dashboard/panels/SpreadPanel";
import PortfolioPanel from "./dashboard/panels/PortfolioPanel";

export default function App() {
  const [sim, setSim] = useState(null);
  const [risk, setRisk] = useState(null);
  const [surface, setSurface] = useState(null);
  const [portfolio, setPortfolio] = useState(null);

  useEffect(() => {
    fetch("/.netlify/functions/simulate?steps=24&paths=3000")
      .then(r => r.json())
      .then(setSim);

    fetch("/.netlify/functions/risk")
      .then(r => r.json())
      .then(setRisk);

    fetch("/.netlify/functions/surface")
      .then(r => r.json())
      .then(setSurface);

    fetch("/.netlify/functions/portfolio")
      .then(r => r.json())
      .then(setPortfolio);
  }, []);

  return (
    <div>
      <h1>Quant Desk</h1>

      <RiskPanel data={risk} />
      <SurfacePanel data={surface} />
      <SpreadPanel data={sim} />
      <PortfolioPanel data={portfolio} />
    </div>
  );
}
