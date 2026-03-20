import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const zonesByCity = {
  Bengaluru: ["BTM", "Koramangala", "HSR", "Indiranagar", "Whitefield", "Yelahanka"],
  Hyderabad: ["Madhapur", "Gachibowli", "Kukatpally", "Ameerpet", "Kondapur", "Secunderabad"],
  Chennai: ["AnnaNagar", "Velachery", "Tnagar", "OMR", "Tambaram", "Adyar"],
};

const AuthPage = () => {
  const { login, signup, sendOtp, verifyOtp } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSessionId, setOtpSessionId] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpHint, setOtpHint] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    city: "Bengaluru",
    avg_income: 1200,
    working_hours: 8,
    work_zones: ["BTM"],
    current_zone: "BTM",
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSignup) {
        if (!otpVerified || !otpSessionId) {
          setError("Please verify phone with OTP before signup.");
          return;
        }
        await signup({ ...form, otp_session_id: otpSessionId });
      } else {
        await login(form.phone, form.password);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  };

  const availableZones = zonesByCity[form.city] || [];

  const onSendOtp = async () => {
    try {
      setError("");
      if (!form.phone) {
        setError("Enter phone first.");
        return;
      }
      const payload = await sendOtp(form.phone);
      setOtpSessionId(payload.otp_session_id);
      setOtpVerified(false);
      setOtpHint(`Mock OTP: ${payload.mock_otp}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send OTP");
    }
  };

  const onVerifyOtp = async () => {
    try {
      setError("");
      await verifyOtp({ phone: form.phone, otp: otpCode, otp_session_id: otpSessionId });
      setOtpVerified(true);
      setOtpHint("Phone verified successfully.");
    } catch (err) {
      setOtpVerified(false);
      setError(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="min-h-screen p-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-4xl rounded-3xl overflow-hidden grid md:grid-cols-2"
      >
        <div className="p-8 bg-gradient-to-br from-emerald-400/20 to-cyan-500/20">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-5 animate-float">
            <ShieldAlert />
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight">AutoShield AI</h1>
          <p className="text-slate-200 mt-3">
            Parametric income insurance for gig workers. Instant disruption detection, smart fraud checks, and automatic payouts.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold">{isSignup ? "Create account" : "Welcome back"}</h2>
          {error ? <p className="text-red-300 text-sm">{error}</p> : null}

          {isSignup ? (
            <input className="w-full bg-white/10 rounded-xl p-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          ) : null}

          <input className="w-full bg-white/10 rounded-xl p-3" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input className="w-full bg-white/10 rounded-xl p-3" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />

          {isSignup ? (
            <div className="grid md:grid-cols-3 gap-2">
              <button type="button" onClick={onSendOtp} className="bg-cyan-400/20 hover:bg-cyan-400/30 rounded-xl py-2 px-3 text-sm">
                Send OTP
              </button>
              <input
                className="bg-white/10 rounded-xl p-2 text-sm"
                placeholder="Enter OTP"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
              />
              <button type="button" onClick={onVerifyOtp} className="bg-emerald-400/20 hover:bg-emerald-400/30 rounded-xl py-2 px-3 text-sm">
                Verify OTP
              </button>
            </div>
          ) : null}

          {isSignup && otpHint ? <p className="text-xs text-cyan-200">{otpHint}</p> : null}
          {isSignup && otpVerified ? <p className="text-xs text-emerald-300">Phone verification complete</p> : null}

          {isSignup ? (
            <>
              <select className="w-full bg-white/10 rounded-xl p-3" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value, work_zones: [zonesByCity[e.target.value][0]], current_zone: zonesByCity[e.target.value][0] })}>
                {Object.keys(zonesByCity).map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
              <input className="w-full bg-white/10 rounded-xl p-3" type="number" placeholder="Average Daily Income" value={form.avg_income} onChange={(e) => setForm({ ...form, avg_income: Number(e.target.value) })} required />
              <input className="w-full bg-white/10 rounded-xl p-3" type="number" placeholder="Working Hours" value={form.working_hours} onChange={(e) => setForm({ ...form, working_hours: Number(e.target.value) })} required />
              <select className="w-full bg-white/10 rounded-xl p-3" value={form.current_zone} onChange={(e) => setForm({ ...form, current_zone: e.target.value })}>
                {availableZones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {availableZones.map((zone) => (
                  <label key={zone} className="flex items-center gap-2 bg-white/5 rounded-lg p-2">
                    <input
                      type="checkbox"
                      checked={form.work_zones.includes(zone)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...form.work_zones, zone]
                          : form.work_zones.filter((z) => z !== zone);
                        setForm({ ...form, work_zones: next.length ? next : [zone] });
                      }}
                    />
                    {zone}
                  </label>
                ))}
              </div>
            </>
          ) : null}

          <button className="w-full bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-900 font-bold rounded-xl py-3">
            {isSignup ? "Sign Up" : "Login"}
          </button>

          <button
            type="button"
            className="text-sm text-cyan-200"
            onClick={() => {
              setIsSignup((s) => !s);
              setOtpCode("");
              setOtpSessionId("");
              setOtpVerified(false);
              setOtpHint("");
              setError("");
            }}
          >
            {isSignup ? "Already have an account? Login" : "Need an account? Sign up"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AuthPage;
