import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type StormInput } from "@shared/routes";
import { useAdmin } from "./use-admin";

export function useStorms() {
  return useQuery({
    queryKey: [api.storms.list.path],
    queryFn: async () => {
      const res = await fetch(api.storms.list.path);
      if (!res.ok) throw new Error("Failed to fetch storms");
      return api.storms.list.responses[200].parse(await res.json());
    },
  });
}

export function useStorm(id: number) {
  return useQuery({
    queryKey: [api.storms.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.storms.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch storm details");
      return api.storms.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateStorm() {
  const queryClient = useQueryClient();
  const { adminKey } = useAdmin();

  return useMutation({
    mutationFn: async (data: StormInput) => {
      // Validate with Zod before sending
      const validated = api.storms.create.input.parse(data);
      
      const res = await fetch(api.storms.create.path, {
        method: api.storms.create.method,
        headers: { 
          "Content-Type": "application/json",
          "x-admin-password": adminKey || "" 
        },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized: Invalid admin password");
        if (res.status === 400) {
          const error = api.storms.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create storm log");
      }
      
      return api.storms.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.storms.list.path] });
    },
  });
}

export function useDeleteStorm() {
  const queryClient = useQueryClient();
  const { adminKey } = useAdmin();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.storms.delete.path, { id });
      const res = await fetch(url, {
        method: api.storms.delete.method,
        headers: {
          "x-admin-password": adminKey || ""
        }
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 404) throw new Error("Storm not found");
        throw new Error("Failed to delete storm");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.storms.list.path] });
    },
  });
}
