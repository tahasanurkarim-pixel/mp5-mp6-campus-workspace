# Personal Tracker

A clean, single-page React application built with **Vite**, **Tailwind CSS**, **shadcn/ui**, and **React Router** to track daily expenses in **TK**, view summary statistics, and use a quick counter.

## Live Demo

🔗 **[View Live App on Vercel](https://week13-expense-log.vercel.app/)**

## Features

- **Expenses Tab (`/`)**: Add expenses (title and amount in TK) with form validation, calculate total spent, delete items, and persist data in `localStorage`.
- **Summary Tab (`/summary`)**: View total item count, total spent (TK), average expense (TK), or clear all expenses.
- **Counter Tab (`/counter`)**: Simple daily counter with `+1`, `-1`, and `Reset` controls.

## Tech Stack & Concepts Used

- **React + Vite**
- **Tailwind CSS + shadcn/ui** (`Button`, `Input`, `Card`)
- **React Hooks**: `useState`, `useEffect` (`localStorage` sync), and `useNavigate` / `useLocation` for tab navigation

## Run Locally

```bash
npm install
npm run dev
```
