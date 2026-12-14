import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
if (existsSync(".env")) process.loadEnvFile(".env");
const secret = process.env.ADMIN_SECRET;
if (!secret || secret.length < 24)
  throw Error(
    "Run npm run setup or configure ADMIN_SECRET with at least 24 characters.",
  );
const dir = resolve(process.env.DATA_DIR || "data");
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(resolve(dir, "examina.sqlite"));
db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;");
db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
// Keep the query interface used by both the public and admin handlers.
export const env = {
  ADMIN_SECRET: secret,
  DB: {
    prepare(sql: string) {
      const stmt = db.prepare(sql);
      return {
        bind(...args: SQLInputValue[]) {
          return {
            first<T = string>(_column?: string) {
              return Object.values(stmt.get(...args) ?? {})[0] as T | undefined;
            },
            all() {
              return { results: stmt.all(...args) };
            },
            run() {
              return stmt.run(...args);
            },
          };
        },
      };
    },
  },
};
