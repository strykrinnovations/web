"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import AdminDashboard from "./AdminDashboard";
import EmployeeDashboard from "./EmployeeDashboard";
import styles from "@/app/admin/admin.module.css";

interface SessionState {
  authenticated: boolean;
  roles: { isAdmin: boolean; isEmployee: boolean };
}

export default function UnifiedPortal() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("role");

  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState<SessionState | null>(null);
  const [activeView, setActiveView] = useState<"admin" | "employee">("admin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as SessionState;
      })
      .catch(() => null)
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated) {
          setSession(data);
          if (initialParam === "employee" && data.roles.isEmployee) {
            setActiveView("employee");
          } else if (data.roles.isAdmin) {
            setActiveView("admin");
          } else {
            setActiveView("employee");
          }
        } else {
          setSession(null);
        }
        setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialParam]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          preferredRole: "auto",
        }),
      });
      const data = (await res.json()) as {
        roles?: { isAdmin: boolean; isEmployee: boolean };
        activeRole?: "admin" | "employee";
        error?: string;
      };
      if (!res.ok || !data.roles) {
        setAuthError(data.error || "Sign in failed.");
      } else {
        setSession({ authenticated: true, roles: data.roles });
        setActiveView(data.activeRole || (data.roles.isAdmin ? "admin" : "employee"));
        setPassword("");
      }
    } catch {
      setAuthError("Network error during sign in.");
    } finally {
      setSigningIn(false);
    }
  };

  if (checking) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <p>Checking session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!session?.authenticated) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <Image
                src="/logo.png"
                alt="Strykr Innovations"
                width={42}
                height={42}
                style={{ background: "transparent", objectFit: "contain" }}
              />
              <div>
                <h1 style={{ marginBottom: 0 }}>Strykr Portal Login</h1>
              </div>
            </div>
            <p>
              Sign in with your Strykr Innovations account. Your dashboard opens automatically based on your authorized role.
            </p>

            <form className={styles.loginForm} onSubmit={handleLogin}>
              <div className={styles.field}>
                <label htmlFor="portal-email">Email Address</label>
                <input
                  id="portal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="portal-password">Password</label>
                <input
                  id="portal-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>
              {authError && <div className={styles.errorMsg}>{authError}</div>}
              <button type="submit" className="btn btn-primary" disabled={signingIn}>
                {signingIn ? "Signing In..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {session.roles.isAdmin && session.roles.isEmployee && (
        <div
          style={{
            paddingTop: "5.5rem",
            backgroundColor: "var(--color-background)",
          }}
        >
          <div className="container" style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={`${styles.tabBtn} ${activeView === "admin" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveView("admin")}
            >
              Admin Dashboard
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${activeView === "employee" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveView("employee")}
            >
              Employee Workspace
            </button>
          </div>
        </div>
      )}

      {activeView === "admin" && session.roles.isAdmin ? (
        <AdminDashboard />
      ) : (
        <EmployeeDashboard />
      )}
    </div>
  );
}
