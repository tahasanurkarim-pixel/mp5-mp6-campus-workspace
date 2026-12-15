# Campus Workspace — React SPA, Authentication & Cloud Notes

**Course:** Software Development I (CSE-2340), Department of Computer Science and Engineering, International Islamic University Chittagong (IIUC)  
**Assessment:** Mini Project 5 & Mini Project 6 (Combined Single-Repository Submission)  
**GitHub Repository:** https://github.com/tahasanurkarim-pixel/mp5-mp6-campus-workspace  
**Live Deployment (Vercel):** https://mp5-mp6-campus-workspace.vercel.app

---

## Project Description

**Campus Workspace** extends the earlier Week 14 React + Firebase Authentication repository (now `mp5-mp6-campus-workspace`) into a complete campus-facing academic notes Single Page Application (SPA). Students authenticate strictly using verified institutional `@ac.bd` email accounts (such as `student@iiuc.ac.bd`) and manage personal study notes privately in Cloud Firestore.

---

## Features Implemented

### Part A — MP5: React Single Page Application (8 Marks)
- **Client-Side Routing (`react-router-dom`):**
  - `/` — Public landing page introducing Campus Workspace with Sign In, Register, and (when authenticated) Dashboard links.
  - `/login` — Public institutional login page (Email/Password + Institutional Google Sign-In).
  - `/register` — Public institutional registration page with email verification instructions and Institutional Google Sign-In.
  - `/dashboard` — Protected personal workspace overview with welcome banner, signed-in email, summary metric cards, and recent notes preview.
  - `/notes` — Protected full personal notes manager (create, search/filter, edit via modal dialog, and delete with confirmation dialog).
  - `*` — Clean 404 Not Found fallback page with navigation back to `/` or `/dashboard`.
- **Reusable Component Architecture:**
  - `AppLayout` (sticky responsive header, active `NavLink` indicators, user email chip, verified badge, Sign Out button, and mobile drawer).
  - `ProtectedRoute`, `PageHeading`, `SummaryCard`, `NoteForm`, and `NoteItem` driven cleanly by props and React state.
- **ShadCN/ui & Responsive Design:**
  - Uses 7 ShadCN/ui components (`Button`, `Card`, `Input`, `Textarea`, `Dialog`, `Alert`, `Badge`) with Geist typography and a restrained academic slate/neutral visual system across mobile and desktop viewports.

### Part B — MP6: Firebase Authentication, Firestore & Security (8 Marks)
- **Institutional Domain Enforcement (`@ac.bd`):**
  - Validated in the UI with `isInstitutionalEmail(email)` (`/^[^\s@]+@([a-zA-Z0-9-]+\.)*ac\.bd$/i`) before calling Firebase Auth, and re-enforced server-side in Firestore Security Rules.
  - Personal domains such as `@gmail.com` are rejected on Email/Password registration, Email/Password login, and Google Sign-In.
- **Mandatory Email Verification:**
  - Registration creates the Firebase Auth account, sends a verification email via `sendEmailVerification(user)`, signs the user out immediately, and instructs them to verify before signing in.
  - Login checks `user.emailVerified` after reloading the profile; unverified users are blocked, signed out, and shown a **Resend Verification Email** button.
- **Institutional Google Sign-In:**
  - Uses `GoogleAuthProvider` with `prompt: 'select_account'` and `signInWithPopup`.
  - Immediately verifies both `isInstitutionalEmail(user.email)` and `user.emailVerified === true`. Unauthorized accounts are immediately removed (if newly created) and signed out with a clear access-denied alert.
- **Persistent Session & Route Protection:**
  - `AuthContext` subscribes to `onAuthStateChanged(auth, ...)` with an `authLoading` guard so refreshing `/dashboard` or `/notes` never falsely signs out a verified `@ac.bd` user.
  - Sign Out invokes `signOut(auth)` and redirects to `/login`, blocking subsequent access to protected routes.
- **Cloud Firestore (`notes` Collection Only):**
  - Single collection: `notes` with fields `title` (String), `content` (String), `userId` (Firebase Auth UID), and `createdAt` (`serverTimestamp()`).
  - Scoped strictly by `where("userId", "==", user.uid)` and sorted client-side by `createdAt` descending to prevent composite index errors.
  - Supports Create, Read (real-time `onSnapshot`), Update (preserving `userId` and `createdAt`), and Delete.
  - Zero passwords or auth tokens are stored in Firestore or `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router DOM v7
- **Styling & UI:** Tailwind CSS v4, ShadCN/ui (`base-nova` / `@base-ui/react`), Lucide React, Geist Variable font
- **Backend Services:** Firebase Authentication (Email/Password + Google Sign-In), Cloud Firestore
- **Hosting:** Vercel (with SPA rewrites via `vercel.json`)

---

## Local Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tahasanurkarim-pixel/mp5-mp6-campus-workspace.git
   cd mp5-mp6-campus-workspace
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
   Required variables in `.env`:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```
   > **Security Note:** `.env` and `*.zip` are listed in `.gitignore` and are never committed to GitHub.

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## Firebase Configuration

1. **Authentication Providers** (Firebase Console -> Authentication -> Sign-in method):
   - Enable **Email/Password**.
   - Enable **Google** (configure project support email).
2. **Authorized Domains** (Firebase Console -> Authentication -> Settings -> Authorized domains):
   - Ensure `localhost` and `mp5-mp6-campus-workspace.vercel.app` are listed so Google Sign-In pop-ups work both locally and on Vercel.
3. **Cloud Firestore:**
   - Provision a Firestore database using the single collection `notes`.

---

## Firestore Security Rules (`firestore.rules`)

Deploy using `npx firebase-tools deploy --only firestore:rules` or paste into Firebase Console -> Firestore Database -> Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email != null
        && request.auth.token.email.matches('(?i).*(@|\\.)ac\\.bd$');
    }

    match /notes/{noteId} {
      allow read, delete: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;

      allow create: if isVerifiedInstitutionalUser()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.title is string
        && request.resource.data.title.size() > 0
        && request.resource.data.content is string
        && request.resource.data.createdAt is timestamp;

      allow update: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.title is string
        && request.resource.data.title.size() > 0
        && request.resource.data.content is string;
    }
  }
}
```

---

## Vercel Deployment Steps

1. Connect the GitHub repository `tahasanurkarim-pixel/mp5-mp6-campus-workspace` to Vercel (Framework Preset: **Vite**).
2. Add all six `VITE_FIREBASE_*` environment variables under **Project Settings -> Environment Variables** for Production, Preview, and Development.
3. Ensure `vercel.json` is present at the repository root so direct refreshes on `/login`, `/register`, `/dashboard`, `/notes`, or unknown routes rewrite cleanly to `/index.html`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
4. Deploy to production and verify direct navigation and refresh across all routes.
