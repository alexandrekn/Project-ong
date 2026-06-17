import { ensureDatabaseAndSchema } from "../db/bootstrap.js";

try {
  await ensureDatabaseAndSchema();
  console.log("Banco configurado com sucesso.");
  process.exit(0);
} catch (error) {
  console.error("Erro ao configurar banco:", error.message);
  process.exit(1);
}
