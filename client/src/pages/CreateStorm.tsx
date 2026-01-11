import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStormSchema } from "@shared/schema";
import { type StormInput } from "@shared/routes";
import { useCreateStorm } from "@/hooks/use-storms";
import { Layout } from "@/components/Layout";
import { AdminGate } from "@/components/AdminGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UploadCloud, X, Radar, Image as ImageIcon } from "lucide-react";

export default function CreateStorm() {
  const [, setLocation] = useLocation();
  const { mutateAsync: createStorm, isPending } = useCreateStorm();
  const { toast } = useToast();

  // Custom handling for file arrays since they aren't standard inputs
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [radarUrls, setRadarUrls] = useState<string[]>([]);

  const form = useForm<StormInput>({
    resolver: zodResolver(insertStormSchema),
    defaultValues: {
      title: "",
      type: "Supercell",
      severity: "Medium",
      hailSize: "",
      description: "",
      mediaUrls: [],
      radarUrls: [],
      date: new Date(),
    },
  });

  const onSubmit = async (data: StormInput) => {
    try {
      await createStorm({
        ...data,
        mediaUrls,
        radarUrls,
        date: new Date(data.date), // Ensure date object
      });
      
      toast({
        title: "Storm Logged Successfully",
        description: "The event has been added to the archive.",
        className: "bg-green-500 border-green-600 text-white",
      });
      
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Error Creating Log",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  const removeMedia = (index: number) => {
    setMediaUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeRadar = (index: number) => {
    setRadarUrls(prev => prev.filter((_, i) => i !== index));
  };

  // Helper function to get upload params
  const getUploadParams = async (file: any) => {
    const res = await fetch("/api/uploads/request-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: file.name,
        size: file.size,
        contentType: file.type,
      }),
    });
    const { uploadURL } = await res.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
      headers: { "Content-Type": file.type },
    };
  };

  return (
    <Layout>
      <AdminGate>
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold mb-2">Log Weather Event</h1>
            <p className="text-muted-foreground">
              Submit a detailed report of the storm. All fields marked with * are required.
            </p>
          </div>

          <div className="glass-panel p-6 md:p-8 rounded-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="col-span-full">
                        <FormLabel>Event Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Massive Hailstorm in Sharjah" {...field} className="bg-black/20" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date & Time</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local" 
                            {...field} 
                            value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ""}
                            onChange={(e) => field.onChange(new Date(e.target.value))}
                            className="bg-black/20 block w-full" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="severity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Severity Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-black/20">
                              <SelectValue placeholder="Select severity" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Extreme">Extreme</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Storm Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-black/20">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Single cell">Single Cell</SelectItem>
                            <SelectItem value="Multicell">Multicell</SelectItem>
                            <SelectItem value="Supercell">Supercell</SelectItem>
                            <SelectItem value="MCs">MCs</SelectItem>
                            <SelectItem value="Squall Line">Squall Line</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hailSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hail Size (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Golf ball sized (4cm)" {...field} value={field.value || ""} className="bg-black/20" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detailed Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the storm progression, damage, and key characteristics..." 
                          className="bg-black/20 min-h-[120px]" 
                          {...field} 
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Media Upload Section */}
                <div className="space-y-6 pt-4 border-t border-white/5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="text-primary w-5 h-5" />
                        <h3 className="font-semibold text-lg">Visual Media</h3>
                      </div>
                      <ObjectUploader
                        maxNumberOfFiles={5}
                        buttonClassName="bg-secondary hover:bg-secondary/80 text-white border border-white/10"
                        onGetUploadParameters={getUploadParams}
                        onComplete={(result) => {
                          const newUrls = result.successful.map(f => f.response?.body?.objectPath).filter(Boolean) as string[];
                          setMediaUrls(prev => [...prev, ...newUrls]);
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <UploadCloud className="w-4 h-4" />
                          Upload Photos/Videos
                        </div>
                      </ObjectUploader>
                    </div>
                    
                    {mediaUrls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {mediaUrls.map((url, i) => (
                          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group">
                            {/* Assuming images for now, could check extension for video tag */}
                            <img src={`/objects/${url}`} alt="Upload preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeMedia(i)}
                              className="absolute top-1 right-1 p-1 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Radar className="text-primary w-5 h-5" />
                        <h3 className="font-semibold text-lg">Radar Imagery</h3>
                      </div>
                      <ObjectUploader
                        maxNumberOfFiles={3}
                        buttonClassName="bg-secondary hover:bg-secondary/80 text-white border border-white/10"
                        onGetUploadParameters={getUploadParams}
                        onComplete={(result) => {
                          const newUrls = result.successful.map(f => f.response?.body?.objectPath).filter(Boolean) as string[];
                          setRadarUrls(prev => [...prev, ...newUrls]);
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <UploadCloud className="w-4 h-4" />
                          Upload Radar
                        </div>
                      </ObjectUploader>
                    </div>

                    {radarUrls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {radarUrls.map((url, i) => (
                          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group">
                            <img src={`/objects/${url}`} alt="Radar preview" className="w-full h-full object-cover grayscale invert" />
                            <button
                              type="button"
                              onClick={() => removeRadar(i)}
                              className="absolute top-1 right-1 p-1 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-6">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => setLocation("/")}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="w-full sm:w-auto min-w-[150px] shadow-lg shadow-primary/20" 
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging Storm...
                      </>
                    ) : "Submit Log"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </AdminGate>
    </Layout>
  );
}
