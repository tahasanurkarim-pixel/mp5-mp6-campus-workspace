import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getAuthErrorMessage(code) {
  switch (code) {
    case "auth/user-not-found":
      return "Account not found.";
    case "auth/wrong-password":
      return "Incorrect password.";
    case "auth/email-already-in-use":
      return "Email already registered.";
    case "auth/invalid-credential":
      return "Invalid credentials.";
    case "auth/invalid-email":
      return "Invalid email format.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    default:
      return "Authentication failed. Please retry.";
  }
}

function AuthCard() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      return setError("Invalid email address.");
    }
    if (password.length < 6) {
      return setError("Minimum 6 characters required.");
    }

    setLoading(true);
    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(getAuthErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 p-6 flex justify-center items-center">
      <Card className="w-full max-w-md border-emerald-200/80 shadow-lg rounded-2xl bg-white/95 p-2">
        <CardHeader className="text-center space-y-1">
          <CardTitle className="text-2xl font-bold text-emerald-950">
            {isSignup ? "Create Account" : "Login"}
          </CardTitle>
          <p className="text-sm text-slate-500">
            {isSignup
              ? "Sign up to access Personal Tracker"
              : "Login to access Personal Tracker"}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <Input
              className="h-11"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              className="h-11"
              type="password"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
            </Button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              {isSignup
                ? "Already have an account? Login"
                : "Don't have an account? Sign Up"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TabBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const tabs = [
    { label: "Expenses", path: "/" },
    { label: "Summary", path: "/summary" },
    { label: "Counter", path: "/counter" },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 bg-emerald-100/80 p-1.5 rounded-xl">
      {tabs.map((t) => (
        <button
          key={t.path}
          onClick={() => navigate(t.path)}
          className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
            pathname === t.path
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-emerald-800/75 hover:text-emerald-900"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function ExpenseTab({ expenses, setExpenses }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  function addExpense(e) {
    e.preventDefault();
    if (!title.trim() || Number(amount) <= 0) {
      return setError("Enter a valid title and amount.");
    }
    setExpenses([...expenses, { id: Date.now(), title: title.trim(), amount: Number(amount) }]);
    setTitle("");
    setAmount("");
    setError("");
  }

  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-4 rounded-xl shadow-sm">
        <span className="text-sm uppercase tracking-wider opacity-90">Total Spent</span>
        <span className="text-2xl font-bold">{total} TK</span>
      </div>

      <form onSubmit={addExpense} className="space-y-3" noValidate>
        <Input
          className="h-11"
          placeholder="Expense title (e.g. Lunch)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="flex gap-2.5">
          <Input
            className="h-11"
            type="number"
            placeholder="Amount (TK)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button type="submit" className="h-11 bg-emerald-600 hover:bg-emerald-700 text-white px-6">
            Add
          </Button>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </form>

      {expenses.length === 0 ? (
        <p className="text-center text-sm text-slate-400 py-8 border border-dashed rounded-xl">
          No expenses yet. Add one above!
        </p>
      ) : (
        <ul className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {expenses.map((item) => (
            <li
              key={item.id}
              className="flex justify-between items-center bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/80 px-4 py-3 rounded-xl text-sm transition"
            >
              <div>
                <p className="font-medium text-slate-800">{item.title}</p>
                <p className="text-xs font-semibold text-emerald-600">{item.amount} TK</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => setExpenses(expenses.filter((x) => x.id !== item.id))}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SummaryTab({ expenses, setExpenses }) {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const avg = expenses.length ? Math.round(total / expenses.length) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
          <p className="text-xs text-emerald-700">Items</p>
          <p className="text-xl font-bold text-emerald-950 mt-1">{expenses.length}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
          <p className="text-xs text-emerald-700">Total</p>
          <p className="text-xl font-bold text-emerald-950 mt-1">{total} TK</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
          <p className="text-xs text-emerald-700">Average</p>
          <p className="text-xl font-bold text-emerald-950 mt-1">{avg} TK</p>
        </div>
      </div>

      {expenses.length > 0 && (
        <Button
          variant="outline"
          className="w-full text-red-600 border-red-200 hover:bg-red-50"
          onClick={() => setExpenses([])}
        >
          Clear All Expenses
        </Button>
      )}
    </div>
  );
}

function CounterTab() {
  const [count, setCount] = useState(0);

  return (
    <div className="text-center space-y-5 py-8 bg-gradient-to-b from-emerald-50/80 to-white rounded-xl border border-emerald-200">
      <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">Daily Counter</p>
      <p className="text-6xl font-extrabold text-emerald-950">{count}</p>
      <div className="flex justify-center gap-3 pt-1">
        <Button variant="outline" className="w-14 h-10" onClick={() => setCount((c) => Math.max(0, c - 1))}>
          -1
        </Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 h-10" onClick={() => setCount((c) => c + 1)}>
          +1
        </Button>
        <Button variant="ghost" className="text-slate-500 h-10" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem("expenses") || "[]"));

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-50 text-emerald-900 text-sm font-medium">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <AuthCard />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 p-8 flex justify-center items-start">
        <Card className="w-full max-w-2xl border-emerald-200/80 shadow-lg rounded-2xl bg-white/95 p-2">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-3">
              <span className="text-xs sm:text-sm font-medium text-emerald-900 truncate">
                {user.email}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => signOut(auth)}
              >
                Logout
              </Button>
            </div>
            <div className="text-center">
              <CardTitle className="text-2xl font-bold text-emerald-950">Personal Tracker</CardTitle>
              <p className="text-sm text-slate-500 mt-1">Expenses, Summary & Daily Counter</p>
            </div>
            <TabBar />
          </CardHeader>
          <CardContent>
            <Routes>
              <Route path="/" element={<ExpenseTab expenses={expenses} setExpenses={setExpenses} />} />
              <Route path="/summary" element={<SummaryTab expenses={expenses} setExpenses={setExpenses} />} />
              <Route path="/counter" element={<CounterTab />} />
            </Routes>
          </CardContent>
        </Card>
      </div>
    </BrowserRouter>
  );
}