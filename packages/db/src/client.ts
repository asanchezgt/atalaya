import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

config({ path: "../../.env.local" });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
	throw new Error("Falta DATABASE_URL en .env.local");
}

const client = postgres(databaseUrl);
export const db = drizzle(client);
