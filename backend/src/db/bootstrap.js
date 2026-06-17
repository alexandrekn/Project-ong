import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../..");
const backendEnvPath = path.resolve(rootDir, "backend/.env");

dotenv.config({ path: backendEnvPath });
dotenv.config();

function buildConfigForDatabase(databaseName) {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    const parsed = new URL(databaseUrl);
    parsed.pathname = `/${databaseName}`;
    return {
      connectionString: parsed.toString(),
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
    };
  }

  return {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: databaseName,
  };
}

function getDatabaseName() {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    const parsed = new URL(databaseUrl);
    return parsed.pathname.replace(/^\//, "") || "petconecta";
  }

  return process.env.DB_NAME || "petconecta";
}

function assertSafeDatabaseName(databaseName) {
  if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
    throw new Error(`Nome de banco inválido: ${databaseName}`);
  }
}

async function connect(config) {
  const client = new Client(config);
  await client.connect();
  return client;
}

async function runSqlFile(client, relativePath) {
  const sqlPath = path.resolve(rootDir, relativePath);
  const sql = await fs.readFile(sqlPath, "utf8");
  await client.query(sql);
}

async function createDatabaseIfMissing(databaseName) {
  const adminDatabases = ["template1", "postgres", databaseName];
  const errors = [];

  for (const adminDatabase of adminDatabases) {
    let adminClient;

    try {
      adminClient = await connect(buildConfigForDatabase(adminDatabase));

      const exists = await adminClient.query("select 1 from pg_database where datname = $1", [databaseName]);
      if (exists.rowCount === 0) {
        await adminClient.query(`create database ${databaseName}`);
        console.log(`[db] Banco ${databaseName} criado automaticamente usando ${adminDatabase}.`);
      }

      return;
    } catch (error) {
      errors.push(`${adminDatabase}: ${error.message}`);
    } finally {
      if (adminClient) {
        await adminClient.end().catch(() => undefined);
      }
    }
  }

  throw new Error(`Não foi possível conectar em um banco administrativo para criar/verificar ${databaseName}. Tentativas: ${errors.join(" | ")}`);
}

async function connectTargetOrCreate(databaseName) {
  try {
    return await connect(buildConfigForDatabase(databaseName));
  } catch (error) {
    // 3D000 = invalid_catalog_name / banco de dados não existe.
    // Se o banco não existir, tentamos criar. Se for senha, porta, host, etc., mostramos o erro real.
    if (error.code !== "3D000") {
      throw error;
    }

    await createDatabaseIfMissing(databaseName);
    return connect(buildConfigForDatabase(databaseName));
  }
}

export async function ensureDatabaseAndSchema() {
  const databaseName = getDatabaseName();
  assertSafeDatabaseName(databaseName);

  const targetClient = await connectTargetOrCreate(databaseName);

  try {
    await runSqlFile(targetClient, "database/schema.sql");
    if (process.env.DB_AUTO_SEED !== "false") {
      await runSqlFile(targetClient, "database/seed.sql");
    }
    console.log(`[db] Banco ${databaseName} pronto com schema${process.env.DB_AUTO_SEED === "false" ? "" : " e seed"}.`);
  } finally {
    await targetClient.end();
  }
}
