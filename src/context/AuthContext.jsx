import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("AUTH USER:", user?.uid, user?.email);

      setLoading(true);
      setProfileError("");
      setFirebaseUser(null);
      setProfile(null);

      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setFirebaseUser(user);

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        console.log("LOOKING FOR FIRESTORE DOC:", `users/${user.uid}`);
        console.log("USER DOC EXISTS:", userSnap.exists());

        if (!userSnap.exists()) {
          setProfileError(
            `User profile not found. Create Firestore document: users/${user.uid}`
          );
          setProfile(null);
          return;
        }

        const data = userSnap.data();

        console.log("USER PROFILE DATA:", data);

        setProfile({
          uid: user.uid,
          ...data,
        });
      } catch (error) {
        console.error("AUTH PROFILE ERROR:", error);
        setProfileError(error.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function logout() {
    await signOut(auth);
    setFirebaseUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        profileError,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}