import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, LogOut, User, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { navItemsFor, accountTypeLabel, EXPLORE_LINKS, ACCOUNT_LINKS } from "@/lib/nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Brand({ inverse = false }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-primary text-[17px] font-bold text-[hsl(var(--lime))] shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        ₱
      </span>
      <span className="leading-none">
        <span
          className={`block font-heading text-[17px] font-extrabold tracking-tight ${
            inverse ? "text-white" : "text-foreground"
          }`}
        >
          Presyong<span className="text-emerald-700">Bayan</span>
        </span>
        <span
          className={`mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.16em] sm:block ${
            inverse ? "text-white/50" : "text-muted-foreground"
          }`}
        >
          Make every peso count
        </span>
      </span>
    </Link>
  );
}

function UserMenu({ user }) {
  const { logout } = useAuth();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm font-medium shadow-sm outline-none transition hover:border-emerald-600/40 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
          {(user.full_name || user.email || "U").slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden max-w-[9rem] truncate sm:block">{user.full_name?.split(" ")[0] || "Account"}</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-semibold">{user.full_name || "PresyongBayan user"}</span>
          <span className="block truncate text-xs text-muted-foreground">{accountTypeLabel(user)} account</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ACCOUNT_LINKS.map((item) => (
          <DropdownMenuItem key={item.to} asChild>
            <Link to={item.to} className="cursor-pointer">
              {item.to === "/profile" ? <User className="mr-2 h-4 w-4" /> : null}
              {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={() => logout()} className="cursor-pointer text-destructive focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function SiteHeader() {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const items = navItemsFor(user);

  const handleSignOut = () => {
    setOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-[hsl(var(--ivory))]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Brand />

        <div className="hidden items-center gap-1 lg:flex">
          <nav className="flex items-center gap-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${isActive ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              Explore <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {EXPLORE_LINKS.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to} className="cursor-pointer">
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          {isLoadingAuth ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-secondary" />
          ) : isAuthenticated ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden rounded-full sm:inline-flex" onClick={navigateToLogin}>
                Sign in
              </Button>
              <Button asChild size="sm" className="rounded-full px-4">
                <Link to="/register">Create account</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9 rounded-full lg:hidden" aria-label="Open menu">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-sm border-l-border bg-[hsl(var(--ivory))] p-6">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="mt-2">
                <Brand />
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) => `rounded-xl px-3 py-3 text-[15px] font-semibold transition ${isActive ? "bg-secondary text-primary" : "text-foreground hover:bg-secondary"}`}
                  >
                    {item.label}
                  </NavLink>
                ))}
                <p className="mt-4 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Explore
                </p>
                {EXPLORE_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-secondary"
                  >
                    {item.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <>
                    <p className="mt-4 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      Account
                    </p>
                    {ACCOUNT_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-secondary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </>
                )}
              </nav>
              <div className="mt-8 border-t border-border pt-6">
                {isAuthenticated ? (
                  <Button variant="outline" className="w-full rounded-full" onClick={handleSignOut}>
                    Sign out
                  </Button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button asChild className="w-full rounded-full">
                      <Link to="/register" onClick={() => setOpen(false)}>
                        Create account
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full rounded-full"
                      onClick={() => setOpen(false)}
                    >
                      <Link to="/login">Sign in</Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}