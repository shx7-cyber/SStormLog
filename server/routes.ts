import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Object Storage routes
  registerObjectStorageRoutes(app);

  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123"; // Default fallback, should be set in secrets

  // Middleware to check admin password for protected routes
  const requireAdmin = (req: any, res: any, next: any) => {
    const password = req.headers['x-admin-password'];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Unauthorized: Invalid admin password" });
    }
    next();
  };

  app.get(api.storms.list.path, async (req, res) => {
    const storms = await storage.getStorms();
    res.json(storms);
  });

  app.get(api.storms.get.path, async (req, res) => {
    const storm = await storage.getStorm(Number(req.params.id));
    if (!storm) {
      return res.status(404).json({ message: 'Storm not found' });
    }
    res.json(storm);
  });

  app.post(api.storms.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.storms.create.input.parse(req.body);
      const storm = await storage.createStorm(input);
      res.status(201).json(storm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.storms.delete.path, requireAdmin, async (req, res) => {
    const storm = await storage.getStorm(Number(req.params.id));
    if (!storm) {
      return res.status(404).json({ message: 'Storm not found' });
    }
    await storage.deleteStorm(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.admin.verify.path, async (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const existingStorms = await storage.getStorms();
  if (existingStorms.length === 0) {
    await storage.createStorm({
      title: "Supercell over Dubai",
      date: new Date("2024-04-16T14:30:00"),
      type: "Supercell",
      severity: "Extreme",
      hailSize: "Large (Golf ball)",
      description: "A massive supercell storm causing widespread flooding and large hail across Dubai and Sharjah.",
      mediaUrls: [],
      radarUrls: []
    });
    await storage.createStorm({
      title: "Flash Flood Ras Al Khaimah",
      date: new Date("2024-03-09T09:00:00"),
      type: "Multicell",
      severity: "High",
      hailSize: "Small",
      description: "Heavy rain leading to flash floods in wadis.",
      mediaUrls: [],
      radarUrls: []
    });
  }
}

// Execute seed
seedDatabase().catch(console.error);
