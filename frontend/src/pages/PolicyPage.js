import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { policyApi } from "../services/api";

const PolicyPage = () => {
  const [policy, setPolicy] = useState(null);
  const [form, setForm] = useState({
    weekly_premium: 299,
    rainfall_threshold: 45,
    order_drop_threshold: 60,
  });

  const load = async () => {
    const { data } = await policyApi.getPolicy();
    if (data) {
      setPolicy(data);
      setForm({
        weekly_premium: data.weekly_premium,
        rainfall_threshold: data.rainfall_threshold,
        order_drop_threshold: data.order_drop_threshold,
      });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    const { data } = await policyApi.createPolicy(form);
    setPolicy(data);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <Navbar />
      <div className="glass rounded-2xl p-5">
        <h2 className="font-display text-2xl font-bold mb-4">Weekly Premium Policy</h2>
        <div className="grid md:grid-cols-3 gap-3">
          <label className="text-sm">Weekly Premium
            <input className="w-full bg-white/10 rounded-xl p-3 mt-1" type="number" value={form.weekly_premium} onChange={(e) => setForm({ ...form, weekly_premium: Number(e.target.value) })} />
          </label>
          <label className="text-sm">Rainfall Threshold
            <input className="w-full bg-white/10 rounded-xl p-3 mt-1" type="number" value={form.rainfall_threshold} onChange={(e) => setForm({ ...form, rainfall_threshold: Number(e.target.value) })} />
          </label>
          <label className="text-sm">Order Drop Threshold (%)
            <input className="w-full bg-white/10 rounded-xl p-3 mt-1" type="number" value={form.order_drop_threshold} onChange={(e) => setForm({ ...form, order_drop_threshold: Number(e.target.value) })} />
          </label>
        </div>
        <button onClick={save} className="mt-4 bg-emerald-400 text-slate-900 px-4 py-2 rounded-xl font-semibold">Save Policy</button>

        {policy ? (
          <div className="mt-5 bg-white/5 rounded-xl p-4 text-sm">
            <p>Active: {String(policy.active_status)}</p>
            <p>Risk Level: {policy.risk_level}</p>
            <p>Premium: Rs {policy.weekly_premium}</p>
          </div>
        ) : null}

        <div className="grid md:grid-cols-2 gap-4 mt-5">
          <div className="bg-white/5 rounded-xl p-4 text-sm">
            <h3 className="font-display text-base mb-2">Coverage Snapshot</h3>
            <p>Rainfall trigger: greater than configured threshold.</p>
            <p>AQI trigger: above 300.</p>
            <p>Order trigger: drop above configured percentage.</p>
            <p className="mt-2 text-slate-300">Only income-loss disruptions are covered under weekly premium.</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-sm">
            <h3 className="font-display text-base mb-2">FAQ</h3>
            <p><strong>When does claim start?</strong> Auto-triggered when parametric conditions match your zone activity.</p>
            <p className="mt-2"><strong>How fast is payout?</strong> Instantly after fraud checks pass.</p>
            <p className="mt-2"><strong>Can premium be changed?</strong> Yes, update weekly premium and thresholds anytime.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPage;
