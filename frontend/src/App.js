import { Navigate, Route, Routes, Link, useLocation } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import PolicyPage from "./pages/PolicyPage";
import ClaimsPage from "./pages/ClaimsPage";
import RiskAnalyticsPage from "./pages/RiskAnalyticsPage";
import LandingPage from "./pages/LandingPage";
import { useAuth } from "./context/AuthContext";

const Protected = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
};

const Menu = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;

  const links = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/policy", label: "Policy" },
    { to: "/claims", label: "Claims" },
    { to: "/analytics", label: "Risk Analytics" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 md:px-6">
      <div className="glass rounded-xl p-2 flex gap-2 overflow-auto">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap ${pathname === link.to ? "bg-emerald-400 text-slate-900 font-bold" : "bg-white/5"}`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

function App() {
  return (
    <>
      <Menu />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
        <Route path="/policy" element={<Protected><PolicyPage /></Protected>} />
        <Route path="/claims" element={<Protected><ClaimsPage /></Protected>} />
        <Route path="/analytics" element={<Protected><RiskAnalyticsPage /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
