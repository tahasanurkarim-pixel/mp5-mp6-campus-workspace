export { cn } from "cn";

const INSTITUTIONAL_EMAIL_REGEX = /^[^\s@]+@([a-zA-Z0-9-]+\.)*ac\.bd$/i;

/**
 * Validates that an email address belongs to an @ac.bd institutional domain
 * (e.g., student@iiuc.ac.bd or user@ac.bd).
 */
export function isInstitutionalEmail(email) {
  if (typeof email !== "string") return false;
  return INSTITUTIONAL_EMAIL_REGEX.test(email.trim());
}

/**
 * Formats a Firestore Timestamp, Date, number, or ISO string for display.
 */
export function formatNoteDate(value) {
  if (!value) return "Just now";

  let date;
  if (typeof value?.toDate === "function") {
    date = value.toDate();
  } else if (typeof value?.seconds === "number") {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "Just now";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
