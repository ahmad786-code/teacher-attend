import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Button, TextField } from "@mui/material";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { profile, loading, profileError } = useAuth();

  const [email, setEmail] = useState("admin@school.com");
  const [password, setPassword] = useState("123456");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    console.log("LOGIN PAGE PROFILE:", profile);

    if (!loading && profile?.role === "admin") {
      navigate("/admin", { replace: true });
    }

    if (!loading && profile?.role === "teacher") {
      navigate("/teacher", { replace: true });
    }
  }, [profile, loading, navigate]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setError("Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <h1 className="text-2xl font-bold text-slate-900">
          Teacher Attendance Login
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Admin and teachers can login here.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <TextField
            fullWidth
            label="Email"
            type="email"
            size="small"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            size="small"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {profileError ? (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {profileError}
            </p>
          ) : null}

          {error ? (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          ) : null}

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={submitting || loading}
          >
            {submitting ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-800">Teacher first time?</p>
          <Link to="/teacher-signup" className="text-blue-600">
            Create teacher profile
          </Link>
        </div>
      </div>
    </div>
  );
}