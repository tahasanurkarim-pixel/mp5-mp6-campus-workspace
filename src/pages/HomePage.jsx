import { Link } from "react-router-dom";
import { ArrowRight, BookMarked, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const CAPABILITIES = [
  {
    title: "Institutional Access Control",
    description:
      "Restricted exclusively to verified @ac.bd academic email accounts (such as student@iiuc.ac.bd) with email verification.",
    icon: ShieldCheck,
  },
  {
    title: "Personal Cloud Notes",
    description:
      "Capture lecture summaries, lab tasks, and study outlines in a private workspace synced to your account.",
    icon: BookMarked,
  },
  {
    title: "Private Per-Student Isolation",
    description:
      "Every note is tied to your authenticated UID and enforced by strict Firestore Security Rules.",
    icon: LockKeyhole,
  },
];

export function HomePage() {
  const { isAuthorized, user } = useAuth();

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-border/80 bg-white p-7 shadow-xs sm:p-10">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-medium text-slate-700">
              IIUC · Dept. of CSE
            </Badge>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50/70 text-emerald-800"
            >
              @ac.bd Verified Access
            </Badge>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            A calm, private notes workspace built for campus study.
          </h1>

          <p className="text-base leading-relaxed text-muted-foreground">
            Campus Workspace gives university students a focused place to organize
            course notes, lab reminders, and project outlines—protected by
            institutional email verification and user-isolated cloud storage.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthorized ? (
              <>
                <Link
                  to="/dashboard"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-10 gap-2 px-5"
                  )}
                >
                  Go to Dashboard
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/notes"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 px-5"
                  )}
                >
                  Open My Notes
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-10 gap-2 px-5"
                  )}
                >
                  Sign In
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 px-5"
                  )}
                >
                  Register Account
                </Link>
              </>
            )}
          </div>

          {isAuthorized && user ? (
            <p className="text-xs text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium text-slate-800">{user.email}</span>.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Use your verified institutional email ending in{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
                @ac.bd
              </code>{" "}
              (for example,{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
                student@iiuc.ac.bd
              </code>
              ).
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="workspace-highlights" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="workspace-highlights"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Built for academic reliability
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {CAPABILITIES.map(({ title, description, icon: Icon }) => (
            <Card
              key={title}
              className="border border-border/80 bg-white shadow-xs"
            >
              <CardHeader className="space-y-3 pb-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                  <Icon className="size-4.5" aria-hidden="true" />
                </div>
                <CardTitle className="text-base font-semibold text-slate-900">
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
