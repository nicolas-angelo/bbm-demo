import { resolve } from "node:path";

import { createClerkClient } from "@clerk/backend";

import { createApp } from "./app";
import { openStore } from "./store";

const secretKey = process.env.CLERK_SECRET_KEY;
const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
if (!secretKey || !publishableKey) throw new Error("Configure the Clerk keys in the workspace's .env.local file.");

const origins = process.env.BBM_WEB_ORIGINS ??
  "http://localhost:3000,http://127.0.0.1:3000,https://sonly-nonvisional-mckenna.ngrok-free.dev";
const authorizedParties = origins.split(",").map((origin) => origin.trim()).filter(Boolean);
if (!authorizedParties.length) throw new Error("Configure at least one web origin in BBM_WEB_ORIGINS.");

const clerk = createClerkClient({ secretKey, publishableKey });
const location = process.env.TRACKER_DB_PATH ?? resolve(import.meta.dir, "../data/bbm.sqlite");
const store = await openStore(location);
const app = createApp(store, async (request) => {
  if (!request.headers.get("authorization")?.startsWith("Bearer ")) return null;
  const state = await clerk.authenticateRequest(request, { acceptsToken: "session_token", authorizedParties });
  return state.isAuthenticated ? state.toAuth().userId : null;
});

const server = Bun.serve({
  hostname: process.env.API_HOST ?? "127.0.0.1",
  port: Number(process.env.API_PORT ?? 3001),
  fetch: app.fetch,
});
console.log(`BBM API listening at ${server.url}`);
