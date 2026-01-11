import { useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AdminGate({ children }: { children: React.ReactNode }) {
  const { isAdmin, verify, isVerifying } = useAdmin();
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    try {
      await verify(password);
      toast({
        title: "Access Granted",
        description: "Welcome back, Administrator.",
        className: "bg-green-500 border-green-600 text-white",
      });
    } catch (err) {
      toast({
        title: "Access Denied",
        description: "Incorrect password provided.",
        variant: "destructive",
      });
      setPassword("");
    }
  };

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold">Restricted Access</h1>
          <p className="text-muted-foreground">
            This area is restricted to authorized personnel only. 
            Please enter the secure access key to continue.
          </p>
        </div>

        <Card className="glass-panel p-6 md:p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Access Key</label>
              <Input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/20 border-white/10 text-lg tracking-widest focus:border-primary/50"
                autoFocus
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20" 
              disabled={isVerifying || !password}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Authenticate <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
