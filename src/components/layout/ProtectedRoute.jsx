import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isInstitutionalEmail } from "@/lib/utils";

export function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-slate-700" aria-hidden="true" />
        <p className="text-sm font-medium">Verifying institutional session...</p>
      </div>
    );
  }

  const isAllowed = Boolean(
    user && user.emailVerified && isInstitutionalEmail(user.email)
  );

  if (!isAllowed) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
