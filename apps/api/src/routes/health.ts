import { HealthStatusSchema } from "@gotreno/contracts";
import type { FastifyPluginAsync } from "fastify";

export const registerHealthRoute: FastifyPluginAsync = (app) => {
  app.get("/health", () =>
    HealthStatusSchema.parse({
      status: "ok",
      version: process.env.APP_VERSION ?? "0.1.0",
      timestamp: new Date().toISOString(),
    }),
  );

  return Promise.resolve();
};
