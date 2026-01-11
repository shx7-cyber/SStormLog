import { Layout } from "@/components/Layout";
import { AdminGate } from "@/components/AdminGate";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  return (
    <Layout>
      {/* 
        The AdminGate component handles the login form and logic. 
        If authenticated, it renders children.
      */}
      <AdminGate>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 mb-2">
            <ShieldCheck className="w-10 h-10 text-green-500" />
          </div>
          
          <h1 className="text-4xl font-display font-bold">Admin Authenticated</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            You are logged in with administrative privileges. You can now manage storm logs and access restricted controls.
          </p>

          <div className="flex gap-4 pt-4">
            <Link href="/">
              <Button variant="outline" size="lg">Dashboard</Button>
            </Link>
            <Link href="/log-storm">
              <Button size="lg" className="shadow-lg shadow-primary/20">Log New Storm</Button>
            </Link>
          </div>
        </div>
      </AdminGate>
    </Layout>
  );
}
