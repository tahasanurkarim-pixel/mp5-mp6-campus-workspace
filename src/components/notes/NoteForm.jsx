import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function NoteForm({
  initialTitle = "",
  initialContent = "",
  submitLabel = "Save Note",
  submittingLabel = "Saving...",
  onSubmit,
  onCancel,
  resetOnSubmit = false,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError("Please enter a note title before saving.");
      return;
    }

    if (trimmedTitle.length > 140) {
      setError("Note title must be 140 characters or fewer.");
      return;
    }

    if (!trimmedContent) {
      setError("Please add some content to your note.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ title: trimmedTitle, content: trimmedContent });
      if (resetOnSubmit) {
        setTitle("");
        setContent("");
      }
    } catch (err) {
      setError(err?.message || "Could not save note. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <Alert variant="destructive" className="border-red-200 bg-red-50/70">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor={`note-title-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}
          className="text-sm font-medium text-slate-800"
        >
          Title
        </label>
        <Input
          id={`note-title-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}
          type="text"
          placeholder="e.g., CSE-2340 Lecture 14 Summary"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          maxLength={140}
          className="h-10 bg-background"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`note-content-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}
          className="text-sm font-medium text-slate-800"
        >
          Content
        </label>
        <Textarea
          id={`note-content-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}
          placeholder="Write your lecture notes, lab checklist, or study reminders..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={submitting}
          rows={4}
          className="min-h-28 resize-y bg-background leading-relaxed"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
            className="h-9 px-4"
          >
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={submitting} className="h-9 px-4">
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
