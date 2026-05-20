import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { Button, TextField } from "@mui/material";
import { auth, db } from "../lib/firebase";
import { todayKey } from "../utils/date";

export default function TeacherSignupPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    password: "123456",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      const uid = userCredential.user.uid;

      await setDoc(doc(db, "users", uid), {
        name: form.name,
        email: form.email,
        role: "teacher",
        teacherId: uid,
        createdDate: todayKey(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, "teachers", uid), {
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        status: "active",
        admittedDate: todayKey(),
        withdrawnDate: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      navigate("/teacher");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <h1 className="text-2xl font-bold text-slate-900">
          Teacher First Time Signup
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Har teacher apna separate login aur profile banayega.
        </p>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <TextField
            fullWidth
            label="Teacher Name"
            size="small"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            size="small"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Phone"
            size="small"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Subject"
            size="small"
            value={form.subject}
            onChange={(e) => updateField("subject", e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            size="small"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            required
          />

          {error ? (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          ) : null}

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Teacher Account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm">
          Already have account?{" "}
          <Link to="/login" className="text-blue-600">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}