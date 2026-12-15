import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Loader2,
  Search,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  createNote,
  deleteNote,
  subscribeToUserNotes,
  updateNote,
} from "@/lib/notesService";
import { PageHeading } from "@/components/common/PageHeading";
import { NoteForm } from "@/components/notes/NoteForm";
import { NoteItem } from "@/components/notes/NoteItem";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export function NotesPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loadedUid, setLoadedUid] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState("");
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
            ? "Permission denied by Firestore Security Rules. Make sure your @ac.bd email is verified and rules are published."
            : err?.message || "Failed to load your notes."
        );
        setLoadedUid(user.uid);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
    );
  }, [notes, searchQuery]);

  async function handleCreate(noteData) {
    setError("");
    setFeedback("");
    try {
      await createNote(user.uid, noteData);
      setFeedback("Note saved to Cloud Firestore.");
    } catch (err) {
      const message =
        err?.code === "permission-denied"
          ? "Permission denied while creating note. Verify Firestore Security Rules."
          : err?.message || "Failed to create note.";
      setError(message);
      throw new Error(message);
    }
  }

  async function handleUpdate(noteId, noteData) {
    setError("");
    setFeedback("");
    try {
      await updateNote(noteId, noteData);
      setFeedback("Note updated successfully.");
    } catch (err) {
      const message =
        err?.code === "permission-denied"
          ? "Permission denied while updating note."
          : err?.message || "Failed to update note.";
      setError(message);
      throw new Error(message);
    }
  }

  async function handleDelete(noteId) {
    setError("");
    setFeedback("");
    try {
      await deleteNote(noteId);
      setFeedback("Note deleted permanently.");
    } catch (err) {
      setError(
        err?.code === "permission-denied"
          ? "Permission denied while deleting note."
          : err?.message || "Failed to delete note."
      );
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        badge="Cloud Notes"
        title="My Notes"
        subtitle="Create, review, edit, and delete personal notes stored privately in Firestore for your institutional account."
        action={
          <Badge variant="secondary" className="h-7 px-3 text-xs font-medium">
            {loading
              ? "Syncing..."
              : `${notes.length} ${notes.length === 1 ? "note" : "notes"}`}
          </Badge>
        }
      />

      {error ? (
        <Alert variant="destructive" className="border-red-200 bg-red-50/70">
          <AlertCircle className="size-4" />
          <AlertTitle>Sync error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {feedback ? (
        <Alert className="border-emerald-200 bg-emerald-50/70 text-emerald-900">
          <CheckCircle2 className="size-4 text-emerald-700" />
          <AlertDescription className="text-emerald-800">
            {feedback}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <Card className="border border-border/80 bg-white shadow-xs lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FilePlus2 className="size-4 text-slate-700" aria-hidden="true" />
              <CardTitle className="text-base font-semibold text-slate-900">
                Add a New Note
              </CardTitle>
            </div>
            <CardDescription>
              Keep lecture summaries, lab checklists, or course reminders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <NoteForm
              submitLabel="Add Note"
              submittingLabel="Saving to Firestore..."
              onSubmit={handleCreate}
              resetOnSubmit
            />
          </CardContent>
        </Card>

        <section
          aria-label="Saved Notes List"
          className="space-y-4 lg:col-span-7"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="notes-search"
              type="search"
              placeholder="Filter notes by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 bg-white pl-9"
            />
          </div>

          {loading ? (
            <Card className="border border-border/80 bg-white shadow-xs">
              <CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading your notes from Cloud Firestore...
              </CardContent>
            </Card>
          ) : filteredNotes.length === 0 ? (
            <Card className="border border-dashed border-border bg-white/80 shadow-none">
              <CardContent className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-800">
                  {notes.length === 0
                    ? "No notes created yet."
                    : "No notes match your search filter."}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {notes.length === 0
                    ? "Use the form beside this list to save your first cloud note."
                    : "Try clearing the search query to see all saved notes."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredNotes.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
