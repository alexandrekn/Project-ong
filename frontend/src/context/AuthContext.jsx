import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { API_URL, TOKEN_KEY } from "../services/api";

const AuthContext = createContext(null);
const USER_KEY = "petconecta_user";
const PROFILE_KEY = "petconecta_profile";

function getStoredJson(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function persistAuth({ user, profile, session }) {
  const accessToken = session?.access_token;
  if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(PROFILE_KEY);
}

async function authRequest(path, body, token = null, method = "POST") {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { error: { message: payload.message || "Erro na autenticação." } };
    }
    return { data: payload, error: null };
  } catch (_error) {
    return { error: { message: "Backend indisponível. Verifique se a API Node/Express e o PostgreSQL estão rodando." } };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const token = localStorage.getItem(TOKEN_KEY);
      const storedUser = getStoredJson(USER_KEY);
      const storedProfile = getStoredJson(PROFILE_KEY);

      if (!token) {
        clearAuth();
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data, error } = await authRequest("/auth/me", null, token, "GET");
      if (error) {
        clearAuth();
        setUser(null);
        setProfile(null);
      } else {
        setUser(data.user || null);
        setProfile(data.profile || null);
        persistAuth({ user: data.user, profile: data.profile, session: { access_token: token } });
      }
      setLoading(false);
    }

    loadSession();
  }, []);

  async function login(email, password) {
    const { data, error } = await authRequest("/auth/login", { email, password });
    if (error) return { error };

    persistAuth(data);
    setUser(data.user || data.profile);
    setProfile(data.profile || data.user);
    return { user: data.user, profile: data.profile, error: null };
  }

  async function register({
    fullName,
    email,
    password,
    role = "adopter",
    phone,
    city,
    state,
    ong_id,
    ongId,
  }) {
    const { data, error } = await authRequest("/auth/register", {
      fullName,
      email,
      password,
      role,
      phone,
      city,
      state,
      ong_id: ong_id || ongId || null,
    });

    if (error) return { error };

    persistAuth(data);
    setUser(data.user || data.profile);
    setProfile(data.profile || data.user);

    return { user: data.user, profile: data.profile, error: null };
  }

  async function updateProfile(payload) {
    const token = localStorage.getItem(TOKEN_KEY);
    const { data, error } = await authRequest("/auth/me", payload, token, "PATCH");
    if (!error) {
      setProfile(data);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
    }
    return { profile: data, error };
  }

  async function logout() {
    clearAuth();
    setUser(null);
    setProfile(null);
  }

  const value = useMemo(
    () => ({
      user: profile || user,
      authUser: user,
      profile,
      loading,
      login,
      register,
      updateProfile,
      logout,
      isAuthenticated: Boolean(user || profile),
    }),
    [user, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return context;
}
