import { buildApp } from "./app";
import { env } from "./config/env";

async function main() {
  const { app, initSocket } = buildApp();

  try {
    await app.listen({ port: env.PORT, host: "0.0.0.0" });

    // Inicializar Socket.IO após Fastify iniciar
    initSocket();

    console.log(`🚀 Server running on http://localhost:${env.PORT || 3000}`);
    console.log(
      `📚 Documentation available at http://localhost:${env.PORT || 3000}/docs`
    );
    console.log(`🔌 Socket.IO ready for connections`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
