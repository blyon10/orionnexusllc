import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.POSTGRES_PORT ?? 5432);

const pg = new EmbeddedPostgres({
  databaseDir: path.join(root, ".local", "pgdata"),
  user: "atelier",
  password: "atelier",
  port,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C", "--lc-collate=C", "--lc-ctype=C"],
});

async function ensureUtf8Database() {
  const client = pg.getPgClient("atelier");
  await client.connect();
  const { rows } = await client.query("SHOW server_encoding");
  const encoding = rows[0]?.server_encoding;
  await client.end();
  if (encoding === "UTF8") return;

  console.info(`Database encoding is ${encoding}; recreating atelier as UTF8.`);
  const admin = pg.getPgClient("postgres");
  await admin.connect();
  await admin.query(`
    SELECT pg_terminate_backend(pid)
    FROM pg_stat_activity
    WHERE datname = 'atelier' AND pid <> pg_backend_pid()
  `);
  await admin.query("DROP DATABASE atelier");
  await admin.query(`
    CREATE DATABASE atelier
    WITH OWNER atelier
    ENCODING 'UTF8'
    LC_COLLATE='C'
    LC_CTYPE='C'
    TEMPLATE template0
  `);
  await admin.end();
}

async function main() {
  try {
    await pg.initialise();
    console.info("Initialized local PostgreSQL data directory.");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/already exists|exists/i.test(message)) {
      console.info("Using existing PostgreSQL data directory.");
    } else {
      throw error;
    }
  }

  await pg.start();

  try {
    await pg.createDatabase("atelier");
    console.info("Created database atelier.");
  } catch {
    console.info("Database atelier already exists.");
  }

  await ensureUtf8Database();

  console.info(`PostgreSQL is ready at postgresql://atelier:atelier@localhost:${port}/atelier`);
  console.info("Leave this process running while you develop. Ctrl+C to stop.");
  await new Promise(() => undefined);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
