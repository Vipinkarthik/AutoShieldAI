import { Bell, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <div className="glass rounded-2xl px-4 py-3 mb-5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-400/20 flex items-center justify-center animate-float">
          <ShieldCheck className="text-emerald-300" size={20} />
        </div>
        <div>
          <p className="text-xs text-slate-300">Income Insurance</p>
          <h1 className="font-display font-bold text-lg">AutoShield AI</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-xs text-slate-300">Welcome</p>
          <p className="font-semibold">{user?.name}</p>
        </div>
        <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition" type="button">
          <Bell size={18} />
        </button>
        <button
          onClick={logout}
          className="p-2 rounded-lg bg-orange-400/20 text-orange-200 hover:bg-orange-400/30 transition"
          type="button"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
};

export default Navbar;
