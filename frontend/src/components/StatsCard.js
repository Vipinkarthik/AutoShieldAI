import { motion } from "framer-motion";

const StatsCard = ({ title, value, icon: Icon, colorClass, subtitle, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
      className="glass rounded-2xl p-4"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-slate-300">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
          {subtitle ? <p className="text-xs text-slate-400 mt-1">{subtitle}</p> : null}
        </div>
        <div className={`w-10 h-10 rounded-lg ${colorClass} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
      </div>
    </motion.div>
  );
};

export default StatsCard;
