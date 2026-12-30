import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import path from "node:path";

const port = Number(process.env.LOCAL_PG_PORT || 5433);
const dbName = process.env.LOCAL_PG_DB || "taskflow";
const dataDir = path.resolve(process.cwd(), ".pgdata");

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "postgres",
    password: "postgres",
    port,
    persistent: true,
    onLog: (msg) => {
      if (process.env.DEBUG_PG) console.log("[pg]", msg);
    },
    onError: (err) => {
      console.error("[pg error]", err);
    },
  });

  const alreadyInitialised = fs.existsSync(path.join(dataDir, "PG_VERSION"));
  if (!alreadyInitialised) {
    console.log(`Initialising local PostgreSQL data directory at ${dataDir}...`);
    await pg.initialise();
  }

  console.log(`Starting local PostgreSQL on 127.0.0.1:${port}...`);
  await pg.start();

  try {
    await pg.createDatabase(dbName);
    console.log(`Created database "${dbName}".`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!message.toLowerCase().includes("already exists")) {
      console.log(`Database "${dbName}" already ready.`);
    }
  }

  console.log(
    `\nPostgreSQL is ready!\nDATABASE_URL="postgresql://postgres:postgres@127.0.0.1:${port}/${dbName}?schema=public"\nPress Ctrl+C to stop.\n`
  );

  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    console.log("\nStopping local PostgreSQL...");
    try {
      await pg.stop();
    } catch (e) {
      console.error("Error stopping PostgreSQL:", e);
    }
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start local PostgreSQL:", err);
  process.exit(1);
});
