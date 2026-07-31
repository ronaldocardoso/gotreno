import Fastify, { type FastifyInstance } from "fastify";

import { registerHealthRoute } from "./routes/health.js";

export interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? true,
  });

  app.register(registerHealthRoute, { prefix: "/v1" });

  return app;
}
