import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut, Line } from "react-chartjs-2";
import Navbar from "../components/Navbar";
import { triggerApi } from "../services/api";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, ArcElement, Tooltip, Legend);

const RiskAnalyticsPage = () => {
  const [snapshot, setSnapshot] = useState(null);

  const load = async () => {
    const { data } = await triggerApi.checkDisruption();
    setSnapshot(data);
  };

  useEffect(() => {
    load();
  }, []);

  const riskData = {
    labels: ["Risk", "Safe"],
    datasets: [{
      data: [
        Math.round((snapshot?.risk?.risk_score || 0) * 100),
        100 - Math.round((snapshot?.risk?.risk_score || 0) * 100),
      ],
      backgroundColor: ["#ff8a4c", "#00d2b4"],
    }],
  };

  const envData = {
    labels: ["Rainfall", "AQI", "Order Drop %"],
    datasets: [{
      label: "Current",
      data: [
        snapshot?.snapshot?.weather?.rainfall || 0,
        snapshot?.snapshot?.pollution?.aqi || 0,
        snapshot?.snapshot?.orders?.orderDropPercent || 0,
      ],
      borderColor: "#7dd3fc",
      backgroundColor: "rgba(125, 211, 252, 0.2)",
      tension: 0.4,
    }],
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <Navbar />
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-4">
          <h2 className="font-display text-xl mb-3">Risk Distribution</h2>
          <div className="max-w-sm mx-auto"><Doughnut data={riskData} /></div>
        </div>
        <div className="glass rounded-2xl p-4">
          <h2 className="font-display text-xl mb-3">Disruption Inputs</h2>
          <Line data={envData} />
          <div className="mt-4 text-sm bg-white/5 rounded-xl p-3">
            <p>Disruption Probability: {snapshot?.risk?.disruption_probability ?? 0}</p>
            <p>Fraud Flag: {String(snapshot?.fraud?.fraud_flag ?? false)}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div className="glass rounded-2xl p-4 text-sm">
          <h3 className="font-display text-lg mb-2">Interpretation Guide</h3>
          <p>Risk Score 0.00-0.39: Low disruption likelihood.</p>
          <p>Risk Score 0.40-0.69: Moderate caution advised.</p>
          <p>Risk Score 0.70-1.00: High potential for income impact.</p>
          <p className="mt-2 text-slate-300">Model uses weather, AQI, order density, and time-of-day inputs.</p>
        </div>
        <div className="glass rounded-2xl p-4 text-sm">
          <h3 className="font-display text-lg mb-2">Reference Benchmarks</h3>
          <p>Rainfall alert threshold: 45 mm (default)</p>
          <p>AQI red-zone threshold: 300</p>
          <p>Order drop risk threshold: 60%</p>
          <p className="mt-2 text-slate-300">Threshold values can be tuned by policy controls.</p>
        </div>
      </div>
    </div>
  );
};

export default RiskAnalyticsPage;
