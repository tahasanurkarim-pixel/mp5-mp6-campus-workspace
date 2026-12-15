import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function NotFoundPage() {
  const { isAuthorized } = useAuth();

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md border border-border/80 bg-white text-center shadow-xs">
        <CardContent className="space-y-5 px-6 py-10">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Compass className="size-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Error 404
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Page not found
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The route you requested does not exist in Campus Workspace. Return
              to the landing page or open your workspace dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              to="/"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 gap-1.5 px-4"
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Home
            </Link>
            {isAuthorized ? (
              <Link
                to="/dashboard"
                className={cn(buttonVariants({ variant: "default" }), "h-9 px-4")}
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className={cn(buttonVariants({ variant: "default" }), "h-9 px-4")}
              >
                Sign In
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
