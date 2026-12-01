import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

function hasValidLocalToken(): boolean {
  const token = localStorage.getItem("token");
  if (!token) {
    return false;
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      localStorage.removeItem("token");
      return false;
    }

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem("token");
      return false;
    }

    return true;
  } catch {
    localStorage.removeItem("token");
    return false;
  }
}

interface ProtectedRouteProps {
  children: React.ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState<boolean>(() => hasValidLocalToken());

  useEffect(() => {
    const verifyAuth = () => {
      const ok = hasValidLocalToken();
      setAuthorized(ok);
      if (!ok) {
        navigate("/login", { replace: true });
      }
    };

    verifyAuth();

    // Catch browser back-forward cache restores and cross-tab logouts
    window.addEventListener("pageshow", verifyAuth);
    window.addEventListener("storage", verifyAuth);
    return () => {
      window.removeEventListener("pageshow", verifyAuth);
      window.removeEventListener("storage", verifyAuth);
    };
  }, [navigate]);

  if (!authorized || !hasValidLocalToken()) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
