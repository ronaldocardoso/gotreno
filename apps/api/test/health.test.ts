import { HealthStatusSchema } from "@gotreno/contracts";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";

const apps = [] as ReturnType<typeof buildApp>[];
let webFixtureRoot = "";

beforeAll(async () => {
  webFixtureRoot = await mkdtemp(join(tmpdir(), "gotreno-web-test-"));
  await writeFile(
    join(webFixtureRoot, "index.html"),
    '<!doctype html><html lang="it"><body>Test web entry</body></html>',
    "utf8",
  );
  await writeFile(
    join(webFixtureRoot, "bundle.js"),
    "window.GoTreno = true;",
    "utf8",
  );
});

afterAll(async () => {
  await rm(webFixtureRoot, { force: true, recursive: true });
});

afterEach(async () => {
  await Promise.all(apps.splice(0).map(async (app) => app.close()));
});

describe("GET /v1/health", () => {
  it("returns the service status using the shared contract", async () => {
    const app = buildApp({ logger: false, webRoot: false });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/v1/health" });
    const payload = HealthStatusSchema.parse(response.json());

    expect(response.statusCode).toBe(200);
    expect(payload.status).toBe("ok");
    expect(payload.version).toBe("0.1.0");
  });
});

describe("web app", () => {
  it("serves the Expo entry point from the root route", async () => {
    const app = buildApp({ logger: false, webRoot: webFixtureRoot });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
    expect(response.body).toContain("Test web entry");
  });

  it("keeps unknown API routes as JSON 404 responses", async () => {
    const app = buildApp({ logger: false, webRoot: webFixtureRoot });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/v1/missing" });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      error: "Not Found",
      statusCode: 404,
    });
  });

  it("serves Expo assets from the Hostinger public prefix", async () => {
    const app = buildApp({ logger: false, webRoot: webFixtureRoot });
    apps.push(app);

    const response = await app.inject({
      method: "GET",
      url: "/public/bundle.js",
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toContain("javascript");
    expect(response.body).toContain("window.GoTreno = true");
  });

  it("does not treat the API namespace root as a web route", async () => {
    const app = buildApp({ logger: false, webRoot: webFixtureRoot });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/v1" });

    expect(response.statusCode).toBe(404);
    expect(response.headers["content-type"]).toContain("application/json");
  });

  it("reports when the production web build is unavailable", async () => {
    const app = buildApp({
      logger: false,
      webRoot: join(webFixtureRoot, "missing"),
    });
    apps.push(app);

    const response = await app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({
      error: "Service Unavailable",
      message: "GoTreno web build unavailable",
      statusCode: 503,
    });
  });
});
