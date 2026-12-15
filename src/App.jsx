import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { NotesPage } from "@/pages/NotesPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const INITIAL_SAMPLE_NOTES = [
  {
    id: "sample-1",
    title: "CSE-2340 Lab Checklist",
    content:
      "Verify React Router navigation, reusable ShadCN/ui components, and responsive layout across mobile and desktop viewports.",
    createdAt: new Date(),
  },
];

export default function App() {
  const [notes, setNotes] = useState(INITIAL_SAMPLE_NOTES);

  async function handleCreateNote({ title, content }) {
    const newNote = {
      id: `note-${Date.now()}`,
      title,
      content,
      createdAt: new Date(),
    };
    setNotes((prev) => [newNote, ...prev]);
  }

  async function handleUpdateNote(noteId, { title, content }) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === noteId ? { ...note, title, content } : note
      )
    );
  }

  async function handleDeleteNote(noteId) {
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage notes={notes} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notes"
              element={
                <ProtectedRoute>
                  <NotesPage
                    notes={notes}
                    onCreateNote={handleCreateNote}
                    onUpdateNote={handleUpdateNote}
                    onDeleteNote={handleDeleteNote}
                  />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}