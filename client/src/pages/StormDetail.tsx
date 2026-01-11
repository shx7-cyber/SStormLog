import { useRoute, useLocation } from "wouter";
import { useStorm, useDeleteStorm } from "@/hooks/use-storms";
import { Layout } from "@/components/Layout";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { 
  Calendar, CloudLightning, Ruler, Activity, Trash2, ArrowLeft,
  Radar, Image as ImageIcon, Loader2
} from "lucide-react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function MediaGrid({ urls, type }: { urls: string[], type: "media" | "radar" }) {
  if (!urls.length) return null;

  return (
    <div className="space-y-4 mt-8">
      <div className="flex items-center gap-2 mb-4">
        {type === "media" ? <ImageIcon className="text-primary w-5 h-5" /> : <Radar className="text-primary w-5 h-5" />}
        <h3 className="text-xl font-display font-bold">{type === "media" ? "Visual Evidence" : "Radar Analysis"}</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {urls.map((url, i) => (
          <div key={i} className="group relative rounded-xl overflow-hidden bg-black/40 border border-white/10 aspect-video cursor-pointer">
            <img 
              src={`/objects/${url}`} 
              alt={`${type} ${i + 1}`} 
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${type === "radar" ? "grayscale invert opacity-90" : ""}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StormDetail() {
  const [, params] = useRoute("/storm/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  
  const { data: storm, isLoading, error } = useStorm(id);
  const { mutateAsync: deleteStorm, isPending: isDeleting } = useDeleteStorm();
  const { isAdmin } = useAdmin();

  const handleDelete = async () => {
    try {
      await deleteStorm(id);
      setLocation("/");
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-12 space-y-8 animate-pulse">
          <div className="h-8 w-32 bg-white/5 rounded" />
          <div className="h-16 w-3/4 bg-white/5 rounded" />
          <div className="grid grid-cols-3 gap-4">
            <div className="h-24 bg-white/5 rounded" />
            <div className="h-24 bg-white/5 rounded" />
            <div className="h-24 bg-white/5 rounded" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !storm) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <h2 className="text-2xl font-bold mb-2">Storm Log Not Found</h2>
          <p className="text-muted-foreground mb-6">The requested storm data could not be retrieved.</p>
          <Button onClick={() => setLocation("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Archive
          </Button>
        </div>
      </Layout>
    );
  }

  const severityColors: Record<string, string> = {
    "Low": "text-green-400",
    "Medium": "text-yellow-400",
    "High": "text-orange-500",
    "Extreme": "text-red-500",
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/")} 
          className="mb-6 pl-0 hover:bg-transparent hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8 border-b border-white/10 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider bg-white/5 border border-white/10 ${severityColors[storm.severity] || "text-white"}`}>
                {storm.severity} Severity
              </span>
              <span className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <Calendar className="w-4 h-4" />
                {format(new Date(storm.date), "MMMM d, yyyy 'at' h:mm a")}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">{storm.title}</h1>
          </div>

          {isAdmin && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Log
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-card border-white/10">
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the storm log 
                    and remove the data from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-white/10 hover:bg-white/5">Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    disabled={isDeleting}
                  >
                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <CloudLightning className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Storm Type</p>
              <p className="font-display font-semibold text-lg">{storm.type}</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Severity Index</p>
              <p className="font-display font-semibold text-lg">{storm.severity}</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Ruler className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Max Hail Size</p>
              <p className="font-display font-semibold text-lg">{storm.hailSize || "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-2xl mb-12">
          <h3 className="text-xl font-display font-bold mb-4">Event Description</h3>
          <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
            {storm.description ? (
              <p className="whitespace-pre-wrap">{storm.description}</p>
            ) : (
              <p className="italic">No detailed description provided for this event.</p>
            )}
          </div>
        </div>

        <div className="space-y-12">
          {storm.mediaUrls && <MediaGrid urls={storm.mediaUrls} type="media" />}
          {storm.radarUrls && <MediaGrid urls={storm.radarUrls} type="radar" />}
        </div>
      </div>
    </Layout>
  );
}
