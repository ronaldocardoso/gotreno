import { z } from "zod";

const DateTimeSchema = z.iso.datetime({ offset: true });

export const StationSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  providerCodes: z.record(z.string(), z.string()).default({}),
});

export const JourneySearchInputSchema = z.object({
  originStationId: z.string(),
  destinationStationId: z.string(),
  departureAt: DateTimeSchema,
  directOnly: z.boolean().default(false),
});

export const JourneyStopSchema = z.object({
  station: StationSchema,
  scheduledArrivalAt: DateTimeSchema.nullable(),
  estimatedArrivalAt: DateTimeSchema.nullable(),
  scheduledDepartureAt: DateTimeSchema.nullable(),
  estimatedDepartureAt: DateTimeSchema.nullable(),
  platform: z.string().nullable(),
});

export const JourneySegmentSchema = z.object({
  id: z.string(),
  operator: z.string(),
  trainNumber: z.string().nullable(),
  serviceName: z.string().nullable(),
  origin: StationSchema,
  destination: StationSchema,
  scheduledDepartureAt: DateTimeSchema,
  estimatedDepartureAt: DateTimeSchema.nullable(),
  scheduledArrivalAt: DateTimeSchema,
  estimatedArrivalAt: DateTimeSchema.nullable(),
  platform: z.string().nullable(),
  status: z.string(),
  stops: z.array(JourneyStopSchema),
});

export const JourneySchema = z.object({
  id: z.string(),
  origin: StationSchema,
  destination: StationSchema,
  scheduledDepartureAt: DateTimeSchema,
  estimatedDepartureAt: DateTimeSchema.nullable(),
  scheduledArrivalAt: DateTimeSchema,
  estimatedArrivalAt: DateTimeSchema.nullable(),
  durationMinutes: z.number().int().nonnegative(),
  changes: z.number().int().nonnegative(),
  status: z.enum([
    "scheduled",
    "on_time",
    "delayed",
    "cancelled",
    "partially_cancelled",
    "unknown",
  ]),
  delayMinutes: z.number().int().nullable(),
  platform: z.string().nullable(),
  priceFrom: z.number().nonnegative().nullable(),
  currency: z.literal("EUR").nullable(),
  purchaseUrl: z.url().nullable(),
  segments: z.array(JourneySegmentSchema),
  dataSource: z.string(),
  updatedAt: DateTimeSchema,
});

export type Station = z.infer<typeof StationSchema>;
export type JourneySearchInput = z.infer<typeof JourneySearchInputSchema>;
export type JourneyStop = z.infer<typeof JourneyStopSchema>;
export type JourneySegment = z.infer<typeof JourneySegmentSchema>;
export type Journey = z.infer<typeof JourneySchema>;
