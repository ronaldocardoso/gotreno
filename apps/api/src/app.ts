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

const defaultWebRootCandidates = [
  resolve(process.cwd(), "public"),
  resolve(process.cwd(), "apps/api/dist/public"),
  resolve(process.cwd(), "dist/public"),
  resolve(dirname(fileURLToPath(import.meta.url)), "public"),
];

function findWebRoot(): string | undefined {
  return defaultWebRootCandidates.find((candidate) =>
    existsSync(resolve(candidate, "index.html")),
  );
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? true,
  });

  app.register(registerHealthRoute, { prefix: "/v1" });

  const webRoot = options.webRoot ?? findWebRoot();

  if (
    typeof webRoot === "string" &&
    existsSync(resolve(webRoot, "index.html"))
  ) {
    app.register(fastifyStatic, {
      root: webRoot,
      wildcard: true,
    });

    app.register(fastifyStatic, {
      root: webRoot,
      prefix: "/public/",
      wildcard: true,
      decorateReply: false,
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
  } else if (webRoot !== false) {
    app.get("/", (_request, reply) =>
      reply.status(503).send({
        error: "Service Unavailable",
        message: "GoTreno web build unavailable",
        statusCode: 503,
      }),
    );
  }

  return app;
}
