import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserNotes } from "@/lib/notesService";
import { PageHeading } from "@/components/common/PageHeading";
import { SummaryCard } from "@/components/dashboard/SummaryCard";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { cn, formatNoteDate } from "@/lib/utils";

export function DashboardPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loadedUid, setLoadedUid] = useState(null);
  const [error, setError] = useState("");
  const loading = Boolean(user?.uid) && loadedUid !== user.uid;

  useEffect(() => {
    if (!user?.uid) return undefined;

    const unsubscribe = subscribeToUserNotes(
      user.uid,
      (userNotes) => {
        setNotes(userNotes);
        setError("");
        setLoadedUid(user.uid);
      },
      (err) => {
        setError(
          err?.code === "permission-denied"
            ? "Firestore access denied. Please ensure Firestore Security Rules are deployed and your @ac.bd email is verified."
            : err?.message || "Failed to load workspace overview."
        );
        setLoadedUid(user.uid);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const latestNote = notes[0] || null;
  const recentNotes = notes.slice(0, 3);

  return (
    <div className="space-y-8">
      <PageHeading
        badge="Private Workspace"
        title="Welcome back"
        subtitle={`Signed in as ${user?.email}. Review your personal cloud notes summary and jump straight into editing.`}
        action={
          <Link
            to="/notes"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 gap-1.5 px-4"
            )}
          >
            Manage My Notes
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      {error ? (
        <Alert variant="destructive" className="border-red-200 bg-red-50/70">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to sync notes</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <section
        aria-label="Workspace Summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <SummaryCard
          title="Total Personal Notes"
          value={loading ? "—" : notes.length}
          description={
            loading
              ? "Syncing from Firestore..."
              : notes.length === 1
                ? "1 saved note in your private collection"
                : `${notes.length} saved notes in your private collection`
          }
          icon={FileText}
        />

        <SummaryCard
          title="Latest Note Activity"
          value={
            loading
              ? "—"
              : latestNote
                ? formatNoteDate(latestNote.createdAt)
                : "No activity"
          }
          description={
            latestNote
              ? `Most recent: ${latestNote.title}`
              : "Create your first note to begin tracking"
          }
          icon={Clock}
        />

        <SummaryCard
          title="Account Verification"
          value="Verified @ac.bd"
          description={user?.email || "Institutional account active"}
          icon={ShieldCheck}
        />
      </section>

      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Notes
            </CardTitle>
            <CardDescription>
              Quick preview of your most recently added cloud notes.
            </CardDescription>
          </div>
          <Link
            to="/notes"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 shrink-0 gap-1 px-3"
            )}
          >
            View All
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>

        <CardContent className="pt-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading your notes...
            </div>
          ) : recentNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-slate-50/70 px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-800">
                Your workspace has no notes yet.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Head over to My Notes to add lecture notes, assignments, or study
                checklists.
              </p>
              <Link
                to="/notes"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "mt-4 h-9 px-4"
                )}
              >
                Create First Note
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {recentNotes.map((note) => (
                <li
                  key={note.id}
                  className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {note.title}
                    </p>
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {note.content}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="w-fit shrink-0 text-[11px] font-normal text-muted-foreground"
                  >
                    {formatNoteDate(note.createdAt)}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
