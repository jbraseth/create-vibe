import { ConvexClient } from "convex/browser";
import { env } from "$env/dynamic/private";

if (!env.CONVEX_URL) {
  throw new Error("CONVEX_URL is not set. Check your .env file.");
}

export const convex = new ConvexClient(env.CONVEX_URL);
