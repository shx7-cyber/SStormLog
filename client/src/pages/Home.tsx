import { Link } from "wouter";
import { useStorms } from "@/hooks/use-storms";
import { Layout } from "@/components/Layout";
import { StormCard } from "@/components/StormCard";
import { Button } from "@/components/ui/button";
import { Plus, Search, Wind } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: storms, isLoading, error } = useStorms();
  const [search, setSearch] = useState("");

  const filteredStorms = storms?.filter(storm => 
    storm.title.toLowerCase().includes(search.toLowerCase()) || 
    storm.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      {/* Hero / Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            UAE Storm Archive
          </h1>
          <p className="text-lg text-muted-foreground">
            A comprehensive log of severe weather events across the Emirates. 
            Documenting hail, supercells, and meteorological anomalies.
          </p>
        </div>
        
        <Link href="/log-storm">
          <Button size="lg" className="shadow-lg shadow-primary/20 hover:shadow-primary/40 font-semibold px-8 h-12 text-base transition-all hover:-translate-y-0.5">
            <Plus className="w-5 h-5 mr-2" />
            Log New Event
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative mb-10 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search storms by title or type..." 
          className="pl-10 bg-secondary/50 border-white/5 focus:border-primary/50 h-11"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Content Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[300px] rounded-2xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 rounded-3xl bg-red-500/5 border border-red-500/10">
          <p className="text-red-400 mb-2">Failed to load data</p>
          <p className="text-sm text-muted-foreground">Please check your connection and try again.</p>
        </div>
      ) : filteredStorms?.length === 0 ? (
        <div className="text-center py-20 rounded-3xl border border-dashed border-white/10 bg-white/5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary mb-4">
            <Wind className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold mb-2">No storms found</h3>
          <p className="text-muted-foreground max-w-xs mx-auto mb-6">
            {search ? "Try adjusting your search terms." : "The archive is currently empty."}
          </p>
          {!search && (
            <Link href="/log-storm">
              <Button variant="outline">Log the first storm</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStorms?.map((storm, idx) => (
            <StormCard key={storm.id} storm={storm} index={idx} />
          ))}
        </div>
      )}
    </Layout>
  );
}
