import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // Fires once on load with cached session, then again on any auth change.
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  const signUp = useCallback(
    (email, password) => createUserWithEmailAndPassword(auth, email, password),
    []
  );

  const logIn = useCallback(
    (email, password) => signInWithEmailAndPassword(auth, email, password),
    []
  );

  const logInWithGoogle = useCallback(() => signInWithPopup(auth, googleProvider), []);

  const logOut = useCallback(() => signOut(auth), []);

  const value = useMemo(
    () => ({ user, checkingAuth, signUp, logIn, logInWithGoogle, logOut }),
    [user, checkingAuth, signUp, logIn, logInWithGoogle, logOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
