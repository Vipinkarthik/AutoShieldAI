import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BadgeIndianRupee, Shield, SignalHigh, Zap, Radio, Clock3 } from "lucide-react";
import { io } from "socket.io-client";
import Navbar from "../components/Navbar";
import StatsCard from "../components/StatsCard";
import AlertTicker from "../components/AlertTicker";
import ZoneHeatmap from "../components/ZoneHeatmap";
import { triggerApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [socketAlerts, setSocketAlerts] = useState([]);

  const load = async () => {
    const { data: payload } = await triggerApi.getDashboard();
    setData(payload);
  };

  useEffect(() => {
    load();

    const socket = io("http://localhost:5000", { transports: ["websocket"] });

    socket.on("connect", () => {
      if (user?.id) {
        socket.emit("subscribe-user", { userId: user.id });
      }
    });

    socket.on("disruption-alert", (payload) => {
      setSocketAlerts((prev) => [
        {
          zone: payload.zone,
          message: `${payload.disruption_type} trigger in ${payload.zone}. Claim: ${payload.claim_status}`,
          severity: payload.claim_status === "rejected" ? "Medium" : "High"
        },
        ...prev
      ].slice(0, 10));
      load();
    });

    socket.on("sweep-update", () => {
      load();
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id]);

  const mergedAlerts = [...socketAlerts, ...(data?.live_alerts || [])].slice(0, 12);

  const staticHighlights = [
    { title: "24x7 Monitoring", detail: "Environmental and order signals are checked continuously." },
    { title: "Hourly Automation", detail: "Scheduler evaluates disruptions and triggers claims every hour." },
    { title: "Zone Intelligence", detail: "Each city zone has separate risk scoring and heatmap visibility." },
    { title: "Fraud Screen", detail: "Claim behavior and location validity are checked before payout." },
  ];

  const weeklyTimeline = [
    "Mon: Normal demand, low disruption",
    "Tue: Rain alert in 2 zones",
    "Wed: AQI spike observed in peak slot",
    "Thu: Claims auto-reviewed and payout simulated",
    "Fri: Risk trend normalized",
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      <Navbar />
      <motion.div className="grid md:grid-cols-4 gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <StatsCard title="Weekly Earnings" value={`Rs ${data?.weekly_earnings ?? 0}`} icon={BadgeIndianRupee} colorClass="bg-emerald-400/20 text-emerald-200" index={0} />
        <StatsCard title="Policy" value={data?.active_policy?.active_status ? "Active" : "Inactive"} icon={Shield} colorClass="bg-cyan-400/20 text-cyan-200" index={1} subtitle={`Premium: Rs ${data?.active_policy?.weekly_premium ?? 0}/week`} />
        <StatsCard title="Risk Level" value={data?.risk_level ?? "Low"} icon={SignalHigh} colorClass="bg-amber-400/20 text-amber-200" index={2} />
        <StatsCard title="Past Claims" value={data?.past_claims?.length ?? 0} icon={Zap} colorClass="bg-orange-400/20 text-orange-200" index={3} />
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <AlertTicker alerts={mergedAlerts} />
        <ZoneHeatmap zoneMap={data?.zone_risk_map || []} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="glass rounded-2xl p-4">
          <h3 className="font-display text-lg mb-3 flex items-center gap-2"><Radio size={16} /> Platform Highlights</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {staticHighlights.map((item) => (
              <div key={item.title} className="bg-white/5 rounded-xl p-3">
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-slate-300 mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <h3 className="font-display text-lg mb-3 flex items-center gap-2"><Clock3 size={16} /> Weekly Ops Timeline</h3>
          <div className="space-y-2">
            {weeklyTimeline.map((line) => (
              <p key={line} className="bg-white/5 rounded-xl p-3 text-sm">{line}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
