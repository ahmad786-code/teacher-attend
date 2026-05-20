import { Logout } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useAuth } from "../context/AuthContext";

export default function AppLayout({ title, children }) {
  const { profile, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{title}</h1>
            <p className="text-xs text-slate-500">
              {profile?.name} · {profile?.role}
            </p>
          </div>

          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<Logout />}
            onClick={logout}
          >
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5">{children}</main>
    </div>
  );
}