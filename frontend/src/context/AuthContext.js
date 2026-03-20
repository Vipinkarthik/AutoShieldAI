import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("autoshield_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (phone, password) => {
    const { data } = await authApi.login({ phone, password });
    localStorage.setItem("autoshield_token", data.token);
    localStorage.setItem("autoshield_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const signup = async (payload) => {
    const { data } = await authApi.register(payload);
    localStorage.setItem("autoshield_token", data.token);
    localStorage.setItem("autoshield_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const sendOtp = async (phone) => {
    const { data } = await authApi.sendOtp({ phone });
    return data;
  };

  const verifyOtp = async ({ phone, otp, otp_session_id }) => {
    const { data } = await authApi.verifyOtp({ phone, otp, otp_session_id });
    return data;
  };

  const logout = () => {
    localStorage.removeItem("autoshield_token");
    localStorage.removeItem("autoshield_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, sendOtp, verifyOtp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
