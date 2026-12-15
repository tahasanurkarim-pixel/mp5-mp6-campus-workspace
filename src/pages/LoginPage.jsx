import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, MailCheck } from "lucide-react";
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

export function LoginPage() {
  const { isAuthorized, signIn, signInWithGoogle, resendVerificationEmail } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (isAuthorized) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthorized, fromPath, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    setNeedsVerification(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isInstitutionalEmail(trimmedEmail)) {
      setError(
        "Access denied. Please use an institutional email ending in @ac.bd (e.g., student@iiuc.ac.bd)."
      );
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      await signIn(trimmedEmail, password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      if (err?.code === "auth/email-not-verified") {
        setNeedsVerification(true);
      }
      setError(err?.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setInfo("");
    setNeedsVerification(false);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate(fromPath, { replace: true });
    } catch (err) {
      if (err?.code !== "auth/popup-closed-by-user") {
        setError(err?.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!resendVerificationEmail) return;
    setError("");
    setInfo("");
    setResending(true);
    try {
      const result = await resendVerificationEmail(email.trim(), password);
      if (result?.alreadyVerified) {
        navigate(fromPath, { replace: true });
        return;
      }
      setInfo(
        "A new verification email has been sent. Please check your institutional inbox and spam folder, then sign in again."
      );
      setNeedsVerification(false);
    } catch (err) {
      setError(
        err?.message || "Could not resend verification email. Please try again."
      );
    } finally {
      setResending(false);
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
            Institutional Login
          </Badge>
          <CardTitle className="text-2xl font-semibold tracking-tight text-slate-900">
            Sign in to Campus Workspace
          </CardTitle>
          <CardDescription>
            Enter your verified{" "}
            <span className="font-medium text-slate-700">@ac.bd</span> academic
            email to open your private notes.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error ? (
            <Alert variant="destructive" className="border-red-200 bg-red-50/70">
              <AlertCircle className="size-4" />
              <AlertTitle>Sign-in blocked</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>{error}</p>
                {needsVerification && resendVerificationEmail ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResendVerification}
                    disabled={resending}
                    className="h-8 gap-1.5 border-red-300 bg-white text-red-700 hover:bg-red-50"
                  >
                    <MailCheck className="size-3.5" aria-hidden="true" />
                    {resending
                      ? "Sending verification email..."
                      : "Resend Verification Email"}
                  </Button>
                ) : null}
              </AlertDescription>
            </Alert>
          ) : null}

          {info ? (
            <Alert className="border-emerald-200 bg-emerald-50/70 text-emerald-900">
              <CheckCircle2 className="size-4 text-emerald-700" />
              <AlertTitle className="text-emerald-950">
                Verification link sent
              </AlertTitle>
              <AlertDescription className="text-emerald-800">
                {info}
              </AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-slate-800"
              >
                Institutional Email
              </label>
              <Input
                id="login-email"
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
                htmlFor="login-password"
                className="text-sm font-medium text-slate-800"
              >
                Password
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || googleLoading}
                className="h-10 bg-background"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="h-10 w-full"
            >
              {loading ? "Signing in..." : "Sign In"}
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
            Need a Campus Workspace account?{" "}
            <Link
              to="/register"
              className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-700"
            >
              Register with @ac.bd
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
