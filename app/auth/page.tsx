"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-browser";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const handle = async () => {
    setLoading(true);
    setError(null);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setConfirm(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setError(error.message);
      else router.push("/programs");
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f7f7",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "-apple-system, 'SF Pro Display', sans-serif",
        padding: "20px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "380px" }}>
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "800",
            color: "#111",
            letterSpacing: "-0.02em",
            marginBottom: "8px",
          }}
        >
          gym
        </h1>
        <p style={{ fontSize: "14px", color: "#999", marginBottom: "40px" }}>
          Track every set. See every gain.
        </p>

        {confirm ? (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              border: "1px solid #f0f0f0",
            }}
          >
            <p
              style={{
                fontSize: "15px",
                color: "#111",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Check your email
            </p>
            <p style={{ fontSize: "14px", color: "#999" }}>
              We sent a confirmation link to <strong>{email}</strong>. Click it
              to activate your account.
            </p>
          </div>
        ) : (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "28px",
              border: "1px solid #f0f0f0",
            }}
          >
            <div
              style={{
                display: "flex",
                background: "#f7f7f7",
                borderRadius: "10px",
                padding: "4px",
                marginBottom: "24px",
              }}
            >
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  style={{
                    flex: 1,
                    padding: "8px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "600",
                    background: mode === m ? "#fff" : "transparent",
                    color: mode === m ? "#111" : "#999",
                    boxShadow:
                      mode === m ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                    transition: "all 0.2s",
                  }}
                >
                  {m === "signin" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "12px 14px",
                  border: "1px solid #eee",
                  borderRadius: "10px",
                  fontSize: "14px",
                  outline: "none",
                  color: "#111",
                }}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handle()}
                style={{
                  padding: "12px 14px",
                  border: "1px solid #eee",
                  borderRadius: "10px",
                  fontSize: "14px",
                  outline: "none",
                  color: "#111",
                }}
              />
            </div>

            {error && (
              <p
                style={{
                  fontSize: "13px",
                  color: "#e53e3e",
                  marginBottom: "16px",
                }}
              >
                {error}
              </p>
            )}

            <button
              onClick={handle}
              disabled={loading || !email || !password}
              style={{
                width: "100%",
                padding: "13px",
                background: "#111",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: "700",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: !email || !password ? 0.4 : 1,
                transition: "opacity 0.2s",
              }}
            >
              {loading
                ? "..."
                : mode === "signin"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
