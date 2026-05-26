import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

export const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle({ client: sql });

// import { drizzle } from "drizzle-orm/node-postgres";
// import { Pool } from "pg";

// export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// export const db = drizzle({ client: pool });
