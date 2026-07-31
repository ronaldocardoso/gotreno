import { HealthStatusSchema, type HealthStatus } from "@gotreno/contracts";

export type HealthCheckState =
  | { kind: "loading" }
  | { kind: "not-configured" }
  | { kind: "online"; data: HealthStatus }
  | { kind: "offline" };

export function createHealthUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/u, "")}/health`;
}

export async function getHealthStatus(): Promise<HealthCheckState> {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!baseUrl) return { kind: "not-configured" };

  try {
    const response = await fetch(createHealthUrl(baseUrl));
    if (!response.ok) return { kind: "offline" };

    const data = HealthStatusSchema.parse(await response.json());
    return { kind: "online", data };
  } catch {
    return { kind: "offline" };
  }
}
