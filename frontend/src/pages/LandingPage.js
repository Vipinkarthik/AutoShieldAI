import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, CloudRain, Wind, TrendingDown, Wallet, Map } from "lucide-react";

const featureCards = [
  {
    title: "Parametric Triggers",
    description: "Automatic payout rules based on rainfall, AQI spikes, and sharp order drops.",
    icon: CloudRain,
  },
  {
    title: "AI Risk Intelligence",
    description: "Zone-wise risk modeling predicts disruptions before earnings are impacted.",
    icon: Wind,
  },
  {
    title: "Instant Claims",
    description: "No paperwork-heavy process. If trigger conditions are met, claim starts instantly.",
    icon: TrendingDown,
  },
  {
    title: "UPI Payout Flow",
    description: "Loss amount is calculated and transferred using a mocked UPI transaction pipeline.",
    icon: Wallet,
  },
];

const steps = [
  "Create account and verify phone",
  "Configure city, work zones, and avg daily income",
  "Activate weekly premium policy",
  "System monitors disruptions every hour",
  "Claim auto-triggers and payout executes when thresholds hit",
];

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <section className="max-w-7xl mx-auto px-4 py-8 md:px-6 md:py-10">
        <div className="glass rounded-3xl p-6 md:p-10 overflow-hidden relative">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-cyan-300/20 blur-2xl" />
          <div className="absolute -bottom-20 -left-8 w-56 h-56 rounded-full bg-emerald-300/20 blur-2xl" />

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs mb-4">
              <ShieldCheck size={14} className="text-emerald-300" />
              Income Protection for Gig Workers
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight max-w-4xl">
              AutoShield AI: Smart insurance that protects your weekly earnings.
            </h1>
            <p className="text-slate-200 mt-4 max-w-3xl text-sm md:text-base">
              Built for delivery partners and gig workers in high-volatility city zones. AutoShield AI continuously monitors disruptions and triggers fast, transparent parametric payouts.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to="/auth" className="px-5 py-3 rounded-xl bg-emerald-400 text-slate-900 font-bold">Get Protected</Link>
              <Link to="/auth" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition">View Demo Access</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-6 py-2 md:py-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {featureCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                className="glass rounded-2xl p-4"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-cyan-200" />
                </div>
                <h3 className="font-display font-semibold">{card.title}</h3>
                <p className="text-sm text-slate-300 mt-2">{card.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-5">
            <h2 className="font-display text-2xl mb-3">How It Works</h2>
            <div className="space-y-2">
              {steps.map((step, idx) => (
                <div key={step} className="bg-white/5 rounded-xl p-3 text-sm">
                  <span className="text-emerald-300 font-semibold">0{idx + 1}</span> {step}
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-5">
            <h2 className="font-display text-2xl mb-3">What Makes It Different</h2>
            <div className="space-y-3 text-sm text-slate-200">
              <p className="bg-white/5 rounded-xl p-3"><Map size={14} className="inline mr-2 text-cyan-200" />Micro-zone monitoring for dense city clusters.</p>
              <p className="bg-white/5 rounded-xl p-3"><CloudRain size={14} className="inline mr-2 text-cyan-200" />Weather and pollution disruption intelligence.</p>
              <p className="bg-white/5 rounded-xl p-3"><TrendingDown size={14} className="inline mr-2 text-cyan-200" />Order density stress detection during peak slots.</p>
              <p className="bg-white/5 rounded-xl p-3"><Wallet size={14} className="inline mr-2 text-cyan-200" />Automated claims with fraud screening checkpoints.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
