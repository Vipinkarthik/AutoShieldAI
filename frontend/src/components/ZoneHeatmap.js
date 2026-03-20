const colorByRisk = (score) => {
  if (score >= 0.75) return "bg-red-500/60 border-red-300";
  if (score >= 0.5) return "bg-amber-500/60 border-amber-300";
  return "bg-emerald-500/50 border-emerald-300";
};

const ZoneHeatmap = ({ zoneMap }) => {
  return (
    <div className="glass rounded-2xl p-4">
      <h3 className="font-display text-lg mb-3">Micro-Zone Risk Heatmap</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {zoneMap?.map((zone) => (
          <div
            key={zone.zone}
            className={`zone-tile rounded-xl p-3 border ${colorByRisk(zone.risk_score)}`}
          >
            <p className="font-semibold">{zone.zone}</p>
            <p className="text-xs">Risk Score: {zone.risk_score}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ZoneHeatmap;
