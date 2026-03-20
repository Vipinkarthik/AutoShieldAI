import { AlertTriangle } from "lucide-react";

const AlertTicker = ({ alerts }) => {
  return (
    <div className="glass rounded-2xl p-4 overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="text-orange-300" size={16} />
        <h3 className="font-display">Live Disruption Alerts</h3>
      </div>
      <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
        {alerts?.length ? alerts.map((a, idx) => (
          <div key={`${a.zone}-${idx}`} className="bg-white/5 rounded-lg px-3 py-2">
            <p className="text-sm">{a.message}</p>
            <p className="text-xs text-slate-300">Severity: {a.severity}</p>
          </div>
        )) : <p className="text-sm text-slate-300">No alerts right now.</p>}
      </div>
    </div>
  );
};

export default AlertTicker;
