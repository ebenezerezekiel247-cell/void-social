import { Ghost, Home, TrendingUp, BarChart2, PenSquare, LogIn, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { Show, useUser, useClerk } from "@clerk/react";

export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const [location, setLocation] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/trending", label: "Trending", icon: TrendingUp },
    { href: "/explore", label: "Explore", icon: BarChart2 },
  ];

  if (mobile) {
    return (
      <div className="flex justify-around items-center w-full">
        {links.map((link) => {
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link key={link.href} href={link.href}>
              <div className={`p-3 rounded-xl transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-white"}`}>
                <link.icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
        <Button size="icon" className="rounded-full w-12 h-12" onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          if (location !== "/") setLocation("/");
        }}>
          <PenSquare className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full w-full py-4 px-2 lg:px-4 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="px-3 lg:px-4 py-2">
          <Ghost className="w-8 h-8 lg:w-10 lg:h-10 text-primary" />
        </div>
        <nav className="space-y-2">
          {links.map((link) => {
            const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}>
                <div
                  className={`flex items-center justify-center lg:justify-start gap-4 px-3 lg:px-4 py-3 rounded-2xl transition-all cursor-pointer ${
                    isActive
                      ? "font-bold text-white glass-panel bg-white/10"
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <link.icon className={`w-6 h-6 ${isActive ? "text-primary" : ""}`} />
                  <span className="hidden lg:inline text-lg">{link.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 px-2 lg:px-0">
          <Show when="signed-in">
            <Button
              className="w-full h-12 lg:h-14 rounded-full text-base lg:text-lg font-bold"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (location !== "/") setLocation("/");
              }}
            >
              <span className="hidden lg:inline">Post to Void</span>
              <PenSquare className="w-5 h-5 lg:hidden" />
            </Button>
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in">
              <Button className="w-full h-12 lg:h-14 rounded-full text-base lg:text-lg font-bold" variant="outline">
                <LogIn className="w-5 h-5 lg:hidden" />
                <span className="hidden lg:inline">Sign in</span>
              </Button>
            </Link>
          </Show>
        </div>
      </div>

      <div className="px-4 pb-4 hidden lg:block">
        <Show when="signed-in">
          <div className="glass-panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              {user?.imageUrl ? (
                <img src={user.imageUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <Ghost className="w-5 h-5 text-primary" />
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-medium text-sm truncate">{user?.fullName || user?.username || "Anonymous"}</span>
              <span className="text-xs text-muted-foreground truncate">
                {user?.primaryEmailAddress?.emailAddress || "ghost_user"}
              </span>
            </div>
            <button
              onClick={() => signOut({ redirectUrl: "/" })}
              className="p-1.5 rounded-full hover:bg-white/10 text-muted-foreground hover:text-white transition-colors shrink-0"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </Show>
        <Show when="signed-out">
          <div className="glass-panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
              <Ghost className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-sm">Anonymous</span>
              <span className="text-xs text-muted-foreground">ghost_user</span>
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}
