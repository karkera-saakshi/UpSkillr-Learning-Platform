
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import translations from "./translations";

const demoLogin = (email, name) => {
  const role = /^instructor/i.test(email)
    ? "instructor"
    : /^admin/i.test(email)
      ? "admin"
      : "learner";

  return {
    token: "demo",
    user: {
      _id: "demo-" + role,
      name: name || "Demo Learner",
      email,
      role,
    },
  };
};

const DEMO = import.meta.env.VITE_DEMO === "true";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("English");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!user || user.role !== "learner" || DEMO) {
      setTheme("light");
      setLanguage("English");
      return;
    }

    const loadPreferences = async () => {
      try {
        const response = await api("/courses/preferences");

        setTheme(response.data?.theme || "light");
        setLanguage(response.data?.language || "English");
      } catch {
        setTheme("light");
        setLanguage("English");
      }
    };

    loadPreferences();
  }, [user]);

  useEffect(() => {
    const handlePreferencesUpdate = (event) => {
      if (event.detail?.theme) {
        setTheme(event.detail.theme);
      }

      if (event.detail?.language) {
        setLanguage(event.detail.language);
      }
    };

    window.addEventListener("preferencesUpdated", handlePreferencesUpdate);

    return () => {
      window.removeEventListener("preferencesUpdated", handlePreferencesUpdate);
    };
  }, []);

  const t = (key) => {
    return translations[language]?.[key] || translations.English[key] || key;
  };

  const save = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    if (DEMO) {
      return { user: save(demoLogin(email)) };
    }

    return await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });
  };

  const verifyLoginOtp = async (email, otp) => {
    if (DEMO) {
      return save(demoLogin(email));
    }

    const data = await api("/auth/login/verify-otp", {
      method: "POST",
      body: { email, otp },
    });

    return save(data);
  };

  const register = async (form) => {
    if (DEMO) {
      return save({
        ...demoLogin(form.email, form.name),
        user: {
          ...demoLogin(form.email, form.name).user,
          role: form.role,
        },
      });
    }

    const endpoint =
      form.role === "admin" ? "/auth/admin/register" : "/auth/register";

    return save(await api(endpoint, {
      method: "POST",
      body: form,
    }));
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setTheme("light");
    setLanguage("English");
  };

  const updateUser = (patch) => {
    const next = { ...user, ...patch };
    localStorage.setItem("user", JSON.stringify(next));
    setUser(next);
  };

  return (
    <AuthCtx.Provider
      value={{
        user,
        login,
        verifyLoginOtp,
        register,
        logout,
        updateUser,
        theme,
        language,
        t,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
