import { z } from "zod";

/**
 * Response of the room analysis service, POST /v1/analyse (API version 1).
 * Validated at the boundary: anything else is treated as a failed analysis.
 */
const dataPng = z.string().startsWith("data:image/png;base64,");

export const surfaceSchema = z.object({
  id: z.string(),
  kind: z.enum(["floor", "wall"]),
  confidence: z.number().min(0).max(1),
  /** Row major 3x3: output pixel (x + 0.5, y + 0.5, 1) -> plane metres */
  homography: z.array(z.number().finite()).length(9),
  mask: dataPng,
  metrics: z.record(z.string(), z.unknown()),
});

export const analysisSchema = z.object({
  version: z.literal("1"),
  width: z.number().int().positive().max(4096),
  height: z.number().int().positive().max(4096),
  surfaces: z.array(surfaceSchema).min(1),
  lighting: z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    shading: dataPng,
    shadingEncoding: z.literal("sqrt-over-3"),
    highlights: dataPng,
    highlightsEncoding: z.literal("sqrt"),
  }),
  rug: dataPng.nullable(),
  timings: z.record(z.string(), z.number()),
  warnings: z.array(z.string()),
  scaleNote: z.string(),
  cached: z.boolean().optional(),
});

export type RoomAnalysis = z.infer<typeof analysisSchema>;
export type AnalysedSurface = z.infer<typeof surfaceSchema>;
