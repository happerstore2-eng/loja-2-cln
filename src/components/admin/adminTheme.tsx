import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type AdminTheme = "dark" | "light";

const KEY = "admin-theme";

const AdminThemeContext = createContext<{
  theme: AdminTheme;
  toggle: () => void;
}>({ theme: "dark", toggle: () => {} });

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AdminTheme>(() => {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem(KEY) as AdminTheme) || "dark";
  });

  useEffect(() => {
    localStorage.setItem(KEY, theme);
  }, [theme]);

  return (
    <AdminThemeContext.Provider
      value={{ theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) }}
    >
      {children}
    </AdminThemeContext.Provider>
  );
}

export const useAdminTheme = () => useContext(AdminThemeContext);
