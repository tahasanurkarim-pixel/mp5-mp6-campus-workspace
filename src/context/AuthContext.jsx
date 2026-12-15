import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAdditionalUserInfo,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { isInstitutionalEmail } from "@/lib/utils";

const AuthContext = createContext(null);

const INSTITUTIONAL_ACCESS_DENIED_MESSAGE =
  "Access denied. Only verified institutional emails ending in @ac.bd (e.g., student@iiuc.ac.bd) are allowed.";

function mapFirebaseAuthError(error) {
  const code = error?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid institutional email or password. Please verify your credentials and try again.";
    case "auth/email-already-in-use":
      return "An account with this institutional email already exists. Please sign in instead.";
    case "auth/invalid-email":
      return "Please enter a valid institutional email address ending in @ac.bd.";
    case "auth/weak-password":
      return "Password is too weak. Please choose at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many unsuccessful attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection and retry.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not yet authorized in Firebase Authentication settings.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Authentication.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (
        currentUser &&
        currentUser.emailVerified &&
        isInstitutionalEmail(currentUser.email)
      ) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isAuthorized = Boolean(
    user && user.emailVerified && isInstitutionalEmail(user.email)
  );

  async function register(email, password) {
    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail)) {
      throw new Error(INSTITUTIONAL_ACCESS_DENIED_MESSAGE);
    }

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
      );
      await sendEmailVerification(credential.user);
      await signOut(auth);
      setUser(null);
      return {
        email: trimmedEmail,
        message: `Account created for ${trimmedEmail}. A verification email has been sent—please verify your institutional email address before signing in.`,
      };
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }

  async function signIn(email, password) {
    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail)) {
      throw new Error(INSTITUTIONAL_ACCESS_DENIED_MESSAGE);
    }

    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }

    await reload(credential.user);
    const refreshedUser = auth.currentUser || credential.user;

    if (!isInstitutionalEmail(refreshedUser.email)) {
      await signOut(auth);
      setUser(null);
      throw new Error(INSTITUTIONAL_ACCESS_DENIED_MESSAGE);
    }

    if (!refreshedUser.emailVerified) {
      await signOut(auth);
      setUser(null);
      const verificationError = new Error(
        "Your institutional email is not verified yet. Please click the verification link in your inbox before signing in."
      );
      verificationError.code = "auth/email-not-verified";
      throw verificationError;
    }

    setUser(refreshedUser);
    return refreshedUser;
  }

  async function resendVerificationEmail(email, password) {
    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail)) {
      throw new Error(INSTITUTIONAL_ACCESS_DENIED_MESSAGE);
    }

    if (!password || password.length < 6) {
      throw new Error(
        "Please enter your account password to resend the verification email."
      );
    }

    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }

    try {
      await reload(credential.user);
      if (credential.user.emailVerified) {
        setUser(credential.user);
        return { alreadyVerified: true };
      }
      await sendEmailVerification(credential.user);
      return { alreadyVerified: false };
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    } finally {
      if (!credential.user.emailVerified) {
        await signOut(auth);
        setUser(null);
      }
    }
  }

  async function signInWithGoogle() {
    let result;
    try {
      result = await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (error?.code === "auth/popup-closed-by-user") {
        throw error;
      }
      throw new Error(mapFirebaseAuthError(error));
    }

    const signedInUser = result.user;
    const isValidInstitutional =
      isInstitutionalEmail(signedInUser?.email) &&
      signedInUser?.emailVerified === true;

    if (!isValidInstitutional) {
      const additionalInfo = getAdditionalUserInfo(result);
      if (additionalInfo?.isNewUser) {
        try {
          await deleteUser(signedInUser);
        } catch {
          // Fall back to signOut if account deletion is rejected.
        }
      }
      await signOut(auth);
      setUser(null);
      throw new Error(INSTITUTIONAL_ACCESS_DENIED_MESSAGE);
    }

    setUser(signedInUser);
    return signedInUser;
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthorized,
        register,
        signIn,
        resendVerificationEmail,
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
