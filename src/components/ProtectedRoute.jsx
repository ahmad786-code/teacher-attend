import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { firebaseUser, profile, loading, profileError } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading...
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  if (profileError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md rounded-2xl bg-white p-6 shadow">
          <h1 className="text-lg font-bold text-red-600">Profile Error</h1>
          <p className="mt-2 text-sm text-slate-600">{profileError}</p>
          <p className="mt-4 text-sm text-slate-500">
            Firestore me users collection ke andar is Auth UID ka document
            create hona chahiye.
          </p>
        </div>
      </div>
    );
  }

  if (!profile || !allowedRoles.includes(profile.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}