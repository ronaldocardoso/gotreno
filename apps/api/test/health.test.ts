import { HealthStatusSchema } from "@gotreno/contracts";
import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";

const apps = [] as ReturnType<typeof buildApp>[];

afterEach(async () => {
  await Promise.all(apps.splice(0).map(async (app) => app.close()));
});

describe("GET /v1/health", () => {
  it("returns the service status using the shared contract", async () => {
    const app = buildApp({ logger: false });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/v1/health" });
    const payload = HealthStatusSchema.parse(response.json());

    expect(response.statusCode).toBe(200);
    expect(payload.status).toBe("ok");
    expect(payload.version).toBe("0.1.0");
  });
});
