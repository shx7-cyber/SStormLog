import { Link } from "wouter";
import { format } from "date-fns";
import { type Storm } from "@shared/schema";
import { CloudRain, Wind, AlertTriangle, Calendar, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface StormCardProps {
  storm: Storm;
  index: number;
}

const severityColors: Record<string, string> = {
  "Low": "text-green-400 bg-green-400/10 border-green-400/20",
  "Medium": "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  "High": "text-orange-500 bg-orange-500/10 border-orange-500/20",
  "Extreme": "text-red-500 bg-red-500/10 border-red-500/20",
};

export function StormCard({ storm, index }: StormCardProps) {
  const severityClass = severityColors[storm.severity] || severityColors["Low"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <Link href={`/storm/${storm.id}`} className="block h-full">
        <div className="group h-full glass-panel rounded-2xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
          
          {/* Subtle gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${severityClass}`}>
                {storm.severity}
              </span>
              <div className="text-muted-foreground text-sm flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(storm.date), "MMM d, yyyy")}
              </div>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
              {storm.title}
            </h3>

            <div className="flex flex-wrap gap-3 mt-2 mb-6">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded border border-white/5">
                <CloudRain className="w-3.5 h-3.5 text-primary" />
                {storm.type}
              </div>
              {storm.hailSize && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded border border-white/5">
                  <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />
                  Hail: {storm.hailSize}
                </div>
              )}
            </div>

            <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
              {storm.description || "No description provided."}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
              <div className="flex gap-1 text-xs text-muted-foreground">
                <span>{(storm.mediaUrls?.length || 0) + (storm.radarUrls?.length || 0)} media items</span>
              </div>
              <span className="text-primary text-sm font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                View Log <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
