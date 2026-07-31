import { describe, expect, it } from "vitest";

import { createHealthUrl } from "../src/api/health";

describe("health API URL", () => {
  it("appends the route to a base URL", () => {
    expect(createHealthUrl("http://localhost:3000/v1")).toBe(
      "http://localhost:3000/v1/health",
    );
  });

  it("does not duplicate the separator", () => {
    expect(createHealthUrl("https://api.gotreno.app/v1/")).toBe(
      "https://api.gotreno.app/v1/health",
    );
  });
});
