import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const NOTES_COLLECTION = "notes";

function getCreatedAtMillis(createdAt) {
  if (!createdAt) return Date.now();
  if (typeof createdAt.toMillis === "function") {
    return createdAt.toMillis();
  }
  if (typeof createdAt.seconds === "number") {
    return createdAt.seconds * 1000;
  }
  const parsed = new Date(createdAt).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Subscribes to the signed-in user's personal notes from the `notes` collection.
 * Filtered strictly by userId and sorted client-side by createdAt descending
 * to avoid requiring a composite Firestore index.
 */
export function subscribeToUserNotes(userId, onNotesChange, onError) {
  const notesQuery = query(
    collection(db, NOTES_COLLECTION),
    where("userId", "==", userId)
  );

  return onSnapshot(
    notesQuery,
    (snapshot) => {
      const notes = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort(
          (a, b) =>
            getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt)
        );
      onNotesChange(notes);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * Creates a note document in the `notes` collection with exact required fields:
 * title, content, userId, createdAt.
 */
export async function createNote(userId, { title, content }) {
  const docRef = await addDoc(collection(db, NOTES_COLLECTION), {
    title: title.trim(),
    content: content.trim(),
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Updates title and content of an existing note while preserving userId and createdAt.
 */
export async function updateNote(noteId, { title, content }) {
  const noteRef = doc(db, NOTES_COLLECTION, noteId);
  await updateDoc(noteRef, {
    title: title.trim(),
    content: content.trim(),
  });
}

/**
 * Deletes an existing note belonging to the authenticated user.
 */
export async function deleteNote(noteId) {
  const noteRef = doc(db, NOTES_COLLECTION, noteId);
  await deleteDoc(noteRef);
}
