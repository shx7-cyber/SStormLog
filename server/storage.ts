import { db } from "./db";
import {
  storms,
  type InsertStorm,
  type Storm
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getStorms(): Promise<Storm[]>;
  getStorm(id: number): Promise<Storm | undefined>;
  createStorm(storm: InsertStorm): Promise<Storm>;
  deleteStorm(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getStorms(): Promise<Storm[]> {
    return await db.select().from(storms).orderBy(desc(storms.date));
  }

  async getStorm(id: number): Promise<Storm | undefined> {
    const [storm] = await db.select().from(storms).where(eq(storms.id, id));
    return storm;
  }

  async createStorm(insertStorm: InsertStorm): Promise<Storm> {
    const [storm] = await db.insert(storms).values(insertStorm).returning();
    return storm;
  }

  async deleteStorm(id: number): Promise<void> {
    await db.delete(storms).where(eq(storms.id, id));
  }
}

export const storage = new DatabaseStorage();
