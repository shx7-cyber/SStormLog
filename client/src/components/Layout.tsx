import { Link, useLocation } from "wouter";
import { CloudLightning, Shield, ShieldCheck, LogOut } from "lucide-react";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { isAdmin, logout } = useAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer transition-opacity hover:opacity-90">
            <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
              <CloudLightning className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              UAE<span className="text-primary">Storm</span>Log
            </span>
          </Link>

          <nav className="flex items-center gap-4">
            {location !== "/" && (
              <Link href="/">
                <Button variant="ghost" className="text-muted-foreground hover:text-white">
                  Dashboard
                </Button>
              </Link>
            )}
            
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-xs font-medium text-green-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Active
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={logout}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-white">
                  <Shield className="w-4 h-4" />
                  Admin
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/20 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground font-display">
            © {new Date().getFullYear()} UAE Storm Log. Secure Meteorological Data Archive.
          </p>
        </div>
      </footer>
    </div>
  );
}
