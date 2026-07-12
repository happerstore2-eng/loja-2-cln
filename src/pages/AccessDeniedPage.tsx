import { useEffect } from "react";

export default function AccessDeniedPage() {
  useEffect(() => {
    document.title = "Access Denied";
  }, []);
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#ffffff",
        color: "#111",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <h1 style={{ fontSize: "1.25rem", fontWeight: 500, letterSpacing: "0.02em" }}>
        Access not allowed.
      </h1>
    </div>
  );
}
