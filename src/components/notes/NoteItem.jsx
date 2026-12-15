import { useState } from "react";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NoteForm } from "@/components/notes/NoteForm";
import { formatNoteDate } from "@/lib/utils";

export function NoteItem({ note, onUpdate, onDelete }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleUpdate(updatedFields) {
    await onUpdate(note.id, updatedFields);
    setEditOpen(false);
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await onDelete(note.id);
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Card className="flex h-full flex-col border border-border/80 bg-card shadow-xs transition-shadow hover:shadow-sm">
        <CardHeader className="space-y-1.5 pb-2">
          <CardTitle className="text-base font-semibold leading-snug text-slate-900">
            {note.title}
          </CardTitle>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{formatNoteDate(note.createdAt)}</span>
          </div>
        </CardHeader>

        <CardContent className="flex-1">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {note.content}
          </p>
        </CardContent>

        <CardFooter className="justify-end gap-2 border-t border-border/70 bg-slate-50/70 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
            className="h-8 gap-1.5 px-3"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="h-8 gap-1.5 px-3"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
            <DialogDescription>
              Update the title or content of your personal note.
            </DialogDescription>
          </DialogHeader>
          <NoteForm
            key={`${note.id}-${note.title}-${note.content}-${editOpen}`}
            initialTitle={note.title}
            initialContent={note.content}
            submitLabel="Update Note"
            submittingLabel="Updating..."
            onSubmit={handleUpdate}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently remove{" "}
              <span className="font-medium text-foreground">“{note.title}”</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
              className="h-9 px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="h-9 px-4"
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
