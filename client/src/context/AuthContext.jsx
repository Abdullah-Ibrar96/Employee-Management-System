import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { shouldRefreshSession, SESSION_REFRESH_INTERVAL_MS } from "./authSession";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastCheckedAtRef = useRef(null);

  const checkSession = async ({ silent = false } = {}) => {
    try {
      const { data } = await api.get("/auth/check-session");
      setUser(data.user);
      lastCheckedAtRef.current = Date.now();
      return data.user;
    } catch (error) {
      setUser(null);
      lastCheckedAtRef.current = null;
      return null;
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  // Check existing authentication session
  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      if (shouldRefreshSession(lastCheckedAtRef.current, now)) {
        checkSession({ silent: true });
      }
    }, SESSION_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [user]);

  // Register
  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    setUser(data.user);
    return data;
  };

  // Login
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    setUser(data.user);
    return data;
  };

  // Logout
  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  // Update Profile
  const updateProfile = async (name) => {
    const { data } = await api.put("/auth/profile", {
      name,
    });

    setUser(data.user);
    return data;
  };

  // Change Password
  const changePassword = async (currentPassword, newPassword) => {
    const { data } = await api.put("/auth/change-password", {
      currentPassword,
      newPassword,
    });

    return data;
  };

  const value = {
    // State
    user,
    loading,
    isAuthenticated: Boolean(user),

    // Actions
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    refreshSession: checkSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};