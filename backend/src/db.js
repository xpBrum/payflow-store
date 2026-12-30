import pg from "pg";

const { Pool } = pg;

export const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined,
    })
  : null;

export async function query(text, params = []) {
  if (!pool) {
    const error = new Error("DATABASE_URL não configurada.");
    error.code = "DATABASE_NOT_CONFIGURED";
    throw error;
  }
  return pool.query(text, params);
}
