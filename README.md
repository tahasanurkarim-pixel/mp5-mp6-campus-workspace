# Week 14 – Personal Tracker SPA (React + Vite + Tailwind CSS + Firebase Auth)

A React Single Page Application (SPA) built with **Vite**, **Tailwind CSS**, **React Router**, and **Firebase Authentication** for Week 14 Class 1–2 Challenge.

## Live Demo
- **Live URL:** [https://week14-expense-log-auth.vercel.app](https://week14-expense-log-auth.vercel.app)

## Features Implemented
- **Combined Login & Sign Up Card:** Toggle between Sign Up (`createUserWithEmailAndPassword`) and Login (`signInWithEmailAndPassword`) on a single card.
- **Protected Access & Session Handling:** Uses `onAuthStateChanged` inside `useEffect` to guard the tracker dashboard so unauthenticated users only see the auth card, while logged-in users see their `user.email`, a **Logout** (`signOut`) button, and the tracker tabs.
- **Controlled Inputs & Form Validation:**
  - Auth form validates email format and minimum 6-character password before submitting.
  - Expense form validates non-empty title and positive amount (`> 0`) before adding an item.
- **LocalStorage Persistence:** Saves and loads expense items from `localStorage` across page reloads.
- **Multi-Tab SPA Views:** Switch between **Expenses**, **Summary**, and **Counter** views smoothly.

## Tech Stack
- React + Vite
- Tailwind CSS & shadcn/ui components
- React Router DOM
- Firebase Authentication

## Run Locally
1. Install dependencies:
   ```bash
   npm install
