import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const storms = pgTable("storms", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  type: text("type").notNull(), // e.g., MCs, Supercell, Single cell, Multicell
  severity: text("severity").notNull(), // e.g., High, Medium, Low
  hailSize: text("hail_size"),
  description: text("description"),
  mediaUrls: text("media_urls").array().default([]),
  radarUrls: text("radar_urls").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStormSchema = createInsertSchema(storms).omit({ 
  id: true, 
  createdAt: true 
});

export type Storm = typeof storms.$inferSelect;
export type InsertStorm = z.infer<typeof insertStormSchema>;

export const adminAuthSchema = z.object({
  password: z.string()
});
