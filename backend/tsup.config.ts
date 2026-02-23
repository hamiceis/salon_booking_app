import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node18",
  outDir: "dist",
  clean: true,
  // Dependências não devem ser empacotadas no build (node_modules fica externo)
  external: ["pg", "drizzle-orm", "fastify", "stripe", "socket.io"],
  noExternal: [], // Adicione aqui pacotes que devem ser compilados junto se necessário
});
