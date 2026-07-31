import { describe, expect, it } from "vitest";

import { HealthStatusSchema, JourneySearchInputSchema } from "../src/index.js";

describe("shared contracts", () => {
  it("accepts a valid health response", () => {
    const result = HealthStatusSchema.safeParse({
      status: "ok",
      version: "0.1.0",
      timestamp: "2026-07-31T15:00:00.000Z",
    });

    expect(result.success).toBe(true);
  });

  it("accepts an Italian timezone offset in journey searches", () => {
    const result = JourneySearchInputSchema.safeParse({
      originStationId: "S01700",
      destinationStationId: "S08409",
      departureAt: "2026-08-05T08:00:00+02:00",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.directOnly).toBe(false);
    }
  });
});
