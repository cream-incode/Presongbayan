import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  LogOut,
  User,
  ChevronDown,
  Compass,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import {
  navItemsFor,
  accountTypeLabel,
  workspaceLabelFor,
  EXPLORE_LINKS,
  ACCOUNT_LINKS,
} from "@/lib/nav";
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
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export function Brand({ inverse = false }) {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2.5">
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
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border/80 bg-card/90 py-1 pl-1 pr-3 text-sm font-medium shadow-sm outline-none transition hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
          {(user.full_name || user.email || "U").slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden max-w-[9rem] truncate sm:block">
          {user.full_name?.split(" ")[0] || "Account"}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-semibold">
            {user.full_name || "PresyongBayan user"}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {accountTypeLabel(user)} account
          </span>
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
        <DropdownMenuItem
          onSelect={() => logout()}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DesktopNavigation({ user, workspaceItems }) {
  return (
    <NavigationMenu className="hidden w-full max-w-none lg:flex">
      <NavigationMenuList className="gap-1">
        <NavigationMenuItem>
          <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#286247] text-white shadow-sm"
                    : "hover:bg-secondary hover:text-[#1C4635]"
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? "#FFFFFF" : "#252C28",
                backgroundColor: isActive ? "#286247" : "transparent",
              })}
            >
              Home
            </NavLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavLink
              to="/compare"
              className={({ isActive }) =>
                `inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#286247] text-white shadow-sm"
                    : "hover:bg-secondary hover:text-[#1C4635]"
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? "#FFFFFF" : "#252C28",
                backgroundColor: isActive ? "#286247" : "transparent",
              })}
            >
              Compare Prices
            </NavLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger className="h-10 rounded-full bg-transparent px-4 text-sm font-semibold text-[#252C28] hover:bg-secondary hover:text-[#1C4635] focus:bg-transparent focus:text-[#252C28] focus-visible:ring-2 focus-visible:ring-[#286247]/40 focus-visible:ring-offset-2 data-[state=open]:bg-secondary data-[state=open]:text-foreground">
            <Compass className="mr-2 h-4 w-4" />
            Explore
          </NavigationMenuTrigger>
          <NavigationMenuContent className=" w-full max-w-full box-border  rounded-2xl border border-white/85 bg-[rgba(250,247,240,0.72)] backdrop-blur-[48px] backdrop-saturate-[180%] p-3 text-[#252C28] shadow-[0_18px_50px_-20px_rgba(37,44,40,0.42),inset_0_1px_0_rgba(255,255,255,0.80)] ring-1 ring-white/25">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
              {EXPLORE_LINKS.map((item) => (
                <NavigationMenuLink key={item.to} asChild>
                  <Link
                    to={item.to}
                    className="flex w-full min-w-0 items-center rounded-xl px-4 py-3 text-sm font-medium text-[#252C28] outline-none transition-colors hover:bg-[rgba(40,98,71,0.10)] hover:text-[#1C4635] focus:bg-[rgba(40,98,71,0.10)]"
                  >
                    {item.label}
                  </Link>
                </NavigationMenuLink>
              ))}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        {user && workspaceItems.length > 0 && (
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 rounded-full bg-transparent px-4 text-sm font-semibold text-[#252C28] hover:bg-secondary hover:text-[#1C4635] data-[state=open]:bg-secondary data-[state=open]:text-foreground">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              {workspaceLabelFor(user)}
            </NavigationMenuTrigger>
            <NavigationMenuContent className=" w-[min(92vw,360px)]  rounded-2xl border border-white/75 bg-[rgba(250,247,240,0.58)] backdrop-blur-[32px] backdrop-saturate-[180%] p-2 text-[#252C28] shadow-[0_18px_50px_-20px_rgba(37,44,40,0.42),inset_0_1px_0_rgba(255,255,255,0.80)] ring-1 ring-white/25">
              <div className="mb-2 px-3 pb-2 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {accountTypeLabel(user)} navigation
                </p>
              </div>
              <div className="flex flex-col gap-1">
                {workspaceItems.map((item) => (
                  <NavigationMenuLink key={item.to} asChild>
                    <Link
                      to={item.to}
                      className="flex items-center rounded-xl px-3 py-3 text-sm font-medium text-[#252C28] outline-none transition-colors hover:bg-secondary hover:text-[#1C4635] focus:bg-secondary"
                    >
                      {item.label}
                    </Link>
                  </NavigationMenuLink>
                ))}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export default function SiteHeader() {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const workspaceItems = navItemsFor(user);

  const handleSignOut = () => {
    setOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b-0 bg-transparent">
      <div className="mx-auto my-3 flex h-[76px] w-[calc(100%-2rem)] max-w-7xl items-center justify-between gap-4 rounded-full border border-white/75 bg-[rgba(250,247,240,0.58)] px-5 shadow-[0_12px_36px_-14px_rgba(37,44,40,0.32),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-white/25 backdrop-blur-[32px] backdrop-saturate-[180%] sm:px-6 lg:px-7">
        <Brand />

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <DesktopNavigation user={user} workspaceItems={workspaceItems} />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {isLoadingAuth ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-secondary" />
          ) : isAuthenticated ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden rounded-full sm:inline-flex"
                onClick={navigateToLogin}
              >
                Sign in
              </Button>
              <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
                <Link to="/register">Create account</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-full lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[86%] max-w-sm overflow-y-auto border-l-border bg-[hsl(var(--ivory))] p-6"
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>

              <div className="mt-2">
                <Brand />
              </div>

              <nav className="mt-8 flex flex-col gap-1">
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Main navigation
                </p>
                {[
                  { label: "Home", to: "/" },
                  { label: "Compare Prices", to: "/compare" },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-3 text-[15px] font-semibold transition ${
                        isActive
                          ? "bg-secondary text-primary"
                          : "text-foreground hover:bg-secondary"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}

                <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Explore
                </p>
                {EXPLORE_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-secondary text-primary"
                          : "text-[#252C28] hover:bg-secondary"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}

                {isAuthenticated && workspaceItems.length > 0 && (
                  <>
                    <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      {workspaceLabelFor(user)}
                    </p>
                    {workspaceItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? "bg-secondary text-primary"
                              : "text-[#252C28] hover:bg-secondary"
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </>
                )}

                {isAuthenticated && (
                  <>
                    <p className="mb-2 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      Account
                    </p>
                    {ACCOUNT_LINKS.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? "bg-secondary text-primary"
                              : "text-[#252C28] hover:bg-secondary"
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </>
                )}
              </nav>

              <div className="mt-8 border-t border-border pt-6">
                {isAuthenticated ? (
                  <Button
                    variant="outline"
                    className="w-full rounded-full"
                    onClick={handleSignOut}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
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
                      variant="outline"
                      className="w-full rounded-full"
                      onClick={() => {
                        setOpen(false);
                        navigateToLogin();
                      }}
                    >
                      Sign in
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
