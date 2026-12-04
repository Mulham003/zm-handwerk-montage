import { Outlet, Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

// Lokale Variante: prüft den localStorage-Admin-Status.
export default function AdminRoute() {
  const { isAuthenticated, isLoadingAuth, logout } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <h1 className="font-display text-2xl font-semibold text-foreground">Kein Zugriff</h1>
          <p className="mt-2 text-muted-foreground">
            Dieser Bereich ist nur für Administratoren freigegeben.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Link to="/" className="text-sm font-medium text-primary">← Zurück zur Webseite</Link>
            <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-primary">
              Zum Login
            </Link>
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-destructive"
            >
              <LogOut className="h-4 w-4" /> Abmelden
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
