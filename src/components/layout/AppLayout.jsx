import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpenText,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: Home, end: true },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, authOnly: true },
  { label: "My Notes", to: "/notes", icon: FileText, authOnly: true },
];

export function AppLayout({ children }) {
  const { user, isAuthorized, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.authOnly || isAuthorized
  );

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      setMobileMenuOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 shadow-xs">
              <BookOpenText className="size-4.5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900">
                Campus Workspace
              </span>
              <span className="block text-[11px] font-medium text-muted-foreground">
                IIUC · CSE-2340
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {visibleNavItems.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )
                }
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthorized && user ? (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-slate-50 px-3 py-1.5">
                  <span
                    className="max-w-48 truncate text-xs font-medium text-slate-700"
                    title={user.email}
                  >
                    {user.email}
                  </span>
                  <Badge
                    variant="secondary"
                    className="bg-emerald-50 text-emerald-800 border-emerald-200/80"
                  >
                    Verified
                  </Badge>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="h-9 gap-1.5 px-3 text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "h-9 px-3.5 text-slate-700"
                  )}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" }),
                    "h-9 px-3.5"
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-border/80 bg-white px-4 py-4 md:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {visibleNavItems.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    )
                  }
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 border-t border-border/80 pt-4">
              {isAuthorized && user ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-slate-50 px-3 py-2">
                    <span className="truncate text-xs font-medium text-slate-700">
                      {user.email}
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-emerald-50 text-emerald-800 border-emerald-200/80"
                    >
                      Verified
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="h-10 w-full justify-center gap-2 text-red-700 border-red-200 hover:bg-red-50"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-10 w-full justify-center"
                    )}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "h-10 w-full justify-center"
                    )}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-border/80 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>Campus Workspace — Department of Computer Science &amp; Engineering, IIUC</p>
          <p>Software Development I (CSE-2340) · Institutional @ac.bd Portal</p>
        </div>
      </footer>
    </div>
  );
}
