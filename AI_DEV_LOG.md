# AI-Assisted Development Log — Campus Workspace (CSE-2340 MP5 & MP6)

- **GitHub Repository:** https://github.com/tahasanurkarim-pixel/mp5-mp6-campus-workspace
- **Live Deployment (Vercel):** https://mp5-mp6-campus-workspace.vercel.app

## 1. Task Understanding
The goal of Mini Projects 5 and 6 is to extend the existing Week 14 React + Firebase Authentication repository (renamed to `mp5-mp6-campus-workspace`) into **Campus Workspace**, an institutional React Single Page Application where IIUC students authenticate exclusively with verified `@ac.bd` email addresses and manage personal study notes in Cloud Firestore.

Key constraints identified upfront:
- Extend the single repository cleanly across two Git milestones (MP5 SPA + UI first, then MP6 Firebase Auth, Firestore CRUD, and Security Rules).
- Use React Router for `/`, `/login`, `/register`, `/dashboard`, `/notes`, and `*`, with Vercel SPA rewrites (`vercel.json`) so browser refreshes never return 404 on client routes.
- Enforce `@ac.bd` domain validation and mandatory email verification for both Email/Password and Google Sign-In.
- Store notes exclusively in one Firestore collection (`notes`) containing `title`, `content`, `userId`, and `createdAt`, protected by strict production `firestore.rules`.
- Move hardcoded Firebase config out of source control into `import.meta.env.VITE_*` environment variables, keeping `.env` gitignored while committing `.env.example`.

---

## 2. AI Assistance Used
AI coding assistance was used throughout planning, refactoring, component scaffolding, security rule validation, and verification:
- **Architecture & Refactoring:** Planned the modular folder structure (`components/layout`, `components/common`, `components/dashboard`, `components/notes`, `context`, `lib`, `pages`) directly inside `mp5-mp6-campus-workspace`.
- **ShadCN/ui Integration:** Added `Textarea`, `Dialog`, `Alert`, and `Badge` alongside existing `Button`, `Card`, and `Input` components matching the repository's `base-nova` Tailwind v4 setup.
- **Firebase Auth & Firestore Integration:** Implemented persistent `onAuthStateChanged` session tracking, `@ac.bd` regex validation, email verification + resend flow, Google Sign-In domain enforcement, and user-scoped Firestore CRUD in `notesService.js`.
- **Security Rules & Deployment Verification:** Validated `firestore.rules` ownership and schema constraints, configured Vercel environment variables, and verified live routes and production builds.

---

## 3. Implementation Decisions
- **Client-Side Sorting Over Composite Indexes:** `subscribeToUserNotes` queries Firestore with `where("userId", "==", userId)` and sorts notes descending by `createdAt` in JavaScript. This prevents composite-index errors during evaluation while keeping queries strictly scoped to the signed-in user's UID (matching `resource.data.userId == request.auth.uid` in `firestore.rules`).
- **Authorized Session Filtering in `AuthContext`:** `onAuthStateChanged` only exposes `user` when `currentUser.emailVerified && isInstitutionalEmail(currentUser.email)` is true, preventing any brief UI flash of private navigation or user info during registration or rejected non-`@ac.bd` Google pop-ups.
- **Unauthorized Google Account Cleanup:** If a user picks a personal `@gmail.com` account via Google Sign-In and it creates a brand-new Firebase Auth record, `AuthContext` deletes that newly created user before calling `signOut(auth)` so unauthorized accounts do not accumulate in Firebase Authentication.
- **Accessible Controlled Modals:** Edit and Delete confirmation dialogs inside `NoteItem` use controlled React state (`editOpen`, `deleteOpen`) with ShadCN `Dialog`, ensuring predictable reset behavior and keyboard accessibility.

---

## 4. Testing Performed
- **Static Linting & Production Builds:** Ran `npm run lint` (`oxlint`) and `npm run build` (`vite build`) at both Milestone 1 (MP5) and Milestone 2 (MP6) with zero errors.
- **Domain Validation Checks:** Verified `isInstitutionalEmail()` accepts `student@iiuc.ac.bd`, `c231001@ugrad.iiuc.ac.bd`, and `admin@ac.bd`, while rejecting `student@gmail.com`, `user@iiuc.edu`, and malformed addresses.
- **Routing & Live Deployment Verification:** Verified live Vercel deployment (`https://mp5-mp6-campus-workspace.vercel.app`) across `/`, `/login`, `/register`, `/dashboard`, `/notes`, and an invalid route `/random-404` on both client-side navigation and direct HTTP refreshes, confirming unauthenticated visits to `/dashboard` and `/notes` redirect to `/login`.
- **Security & Submission Packaging Audit:** Verified with `git status` that `.env` and `*.zip` are ignored by Git, and inspected the local submission archive contents to ensure `node_modules/`, `dist/`, and `.git/` are excluded.

---

## 5. One Real Error Investigated & Fixed
**Issue:** While upgrading the existing `mp5-mp6-campus-workspace` repository and running `npm run build` under Vite 8.4.0, two real compatibility issues surfaced:
1. Vite 8 emitted a native config-loader warning on `vite.config.js` because the legacy configuration used CommonJS `__dirname` inside an ESM (`"type": "module"`) project (`__dirname` in `path.resolve(__dirname, "./src")`).
2. Inspecting the ShadCN components installed by `shadcn@4` (`style: "base-nova"`) showed that `Button` and `Dialog` wrap `@base-ui/react` primitives rather than Radix UI primitives—meaning Radix's `asChild` prop is unsupported and would cause invalid DOM attributes or nested interactive elements if passed to `<Button asChild><Link ... /></Button>`.

**Fix:**
1. Updated `vite.config.js` to use `import.meta.dirname` instead of `__dirname`, eliminating the Vite 8 build warning completely.
2. Styled router links using `buttonVariants()` directly on React Router `<Link>` elements and controlled ShadCN `Dialog` components via `open` / `onOpenChange` React state, resulting in clean, warning-free builds and valid accessible markup.

---

## 6. Personal Reflection
Refactoring a small single-file React + Firebase tracker into a multi-route institutional workspace highlighted how important defense-in-depth is in client-side SPAs. UI validation alone improves usability, but pairing it with mandatory email verification, `onAuthStateChanged` loading guards, strict Firestore Security Rules, and environment-variable hygiene turns a classroom prototype into a genuinely secure application. Separating MP5 and MP6 into two clean milestones also made component boundaries and state ownership much clearer to test and explain.
