import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isInstitutionalEmail } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

function GoogleIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.19 7.19 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09c.95-2.84 3.6-4.94 6.72-4.94Z"
      />
    </svg>
  );
}

export function RegisterPage() {
  const { isAuthorized, register, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (isAuthorized) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthorized, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isInstitutionalEmail(trimmedEmail)) {
      setError(
        "Registration is restricted to institutional email addresses ending in @ac.bd (e.g., student@iiuc.ac.bd)."
      );
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter them carefully.");
      return;
    }

    setLoading(true);
    try {
      const result = await register(trimmedEmail, password);
      setSuccessMessage(
        result?.message ||
          `Account created for ${trimmedEmail}. Please verify your email using the link sent to your inbox before signing in.`
      );
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err?.message || "Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setSuccessMessage("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err?.code !== "auth/popup-closed-by-user") {
        setError(err?.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center py-4 sm:py-8">
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="space-y-2 pb-4">
          <Badge
            variant="secondary"
            className="w-fit font-medium text-slate-700"
          >
            New Institutional Account
          </Badge>
          <CardTitle className="text-2xl font-semibold tracking-tight text-slate-900">
            Create your workspace account
          </CardTitle>
          <CardDescription>
            Register using an official{" "}
            <span className="font-medium text-slate-700">@ac.bd</span> email
            address. Email verification is required before signing in.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error ? (
            <Alert variant="destructive" className="border-red-200 bg-red-50/70">
              <AlertCircle className="size-4" />
              <AlertTitle>Registration error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {successMessage ? (
            <Alert className="border-emerald-200 bg-emerald-50/70 text-emerald-900">
              <CheckCircle2 className="size-4 text-emerald-700" />
              <AlertTitle className="text-emerald-950">
                Verify your institutional email
              </AlertTitle>
              <AlertDescription className="space-y-2 text-emerald-800">
                <p>{successMessage}</p>
                <Link
                  to="/login"
                  className="inline-block font-medium text-emerald-950 underline underline-offset-4"
                >
                  Proceed to Sign In
                </Link>
              </AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="register-email"
                className="text-sm font-medium text-slate-800"
              >
                Institutional Email
              </label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="student@iiuc.ac.bd"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || googleLoading}
                className="h-10 bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-password"
                className="text-sm font-medium text-slate-800"
              >
                Password
              </label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || googleLoading}
                className="h-10 bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-confirm-password"
                className="text-sm font-medium text-slate-800"
              >
                Confirm Password
              </label>
              <Input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading || googleLoading}
                className="h-10 bg-background"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="h-10 w-full"
            >
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/80" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
            className="h-10 w-full gap-2 bg-white font-medium text-slate-800 hover:bg-slate-50"
          >
            <GoogleIcon />
            {googleLoading
              ? "Connecting Google account..."
              : "Continue with Institutional Google Account"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have a verified account?{" "}
            <Link
              to="/login"
              className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-700"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
