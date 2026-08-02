import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { registerHealthRoute } from "./routes/health.js";

export interface BuildAppOptions {
  logger?: boolean;
  webRoot?: false | string;
}

const defaultWebRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "public",
);

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? true,
  });

  app.register(registerHealthRoute, { prefix: "/v1" });

  const webRoot = options.webRoot ?? defaultWebRoot;

  if (webRoot !== false && existsSync(resolve(webRoot, "index.html"))) {
    app.register(fastifyStatic, {
      root: webRoot,
      wildcard: true,
    });

    app.setNotFoundHandler((request, reply) => {
      const isApiPath =
        request.url === "/v1" ||
        request.url.startsWith("/v1?") ||
        request.url.startsWith("/v1/");

      if (request.method === "GET" && !isApiPath) {
        return reply.type("text/html; charset=utf-8").sendFile("index.html");
      }

      return reply.status(404).send({
        error: "Not Found",
        message: `Route ${request.method}:${request.url} not found`,
        statusCode: 404,
      });
    });
  }

  return app;
}
