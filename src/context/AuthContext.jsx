import { createContext, useContext, useState } from "react";
import { isInstitutionalEmail } from "@/lib/utils";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading] = useState(false);

  const isAuthorized = Boolean(
    user && user.emailVerified && isInstitutionalEmail(user.email)
  );

  async function signIn(email) {
    const trimmed = email.trim();
    if (!isInstitutionalEmail(trimmed)) {
      throw new Error(
        "Only institutional email addresses ending in @ac.bd (e.g., student@iiuc.ac.bd) are permitted."
      );
    }
    setUser({
      uid: "mp5-preview-user",
      email: trimmed,
      emailVerified: true,
    });
  }

  async function register(email) {
    const trimmed = email.trim();
    if (!isInstitutionalEmail(trimmed)) {
      throw new Error(
        "Only institutional email addresses ending in @ac.bd (e.g., student@iiuc.ac.bd) are permitted."
      );
    }
    return {
      email: trimmed,
      message:
        "Registration submitted. In MP6, Firebase Authentication sends a verification link to your institutional inbox.",
    };
  }

  async function signInWithGoogle() {
    setUser({
      uid: "mp5-google-preview",
      email: "student@iiuc.ac.bd",
      emailVerified: true,
    });
  }

  async function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthorized,
        signIn,
        register,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
