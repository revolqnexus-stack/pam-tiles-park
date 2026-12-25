/**
 * Tile quantity calculation.
 *
 * Room area  = room length × room width
 * Tile area  = tile length × tile width
 * Estimated  = ceil(room area × (1 + wastage / 100) / tile area)
 *
 * All inputs are converted to metres before any arithmetic so mixed units
 * (room in feet, tiles in millimetres) are handled correctly.
 */

export type LengthUnit = "mm" | "cm" | "m" | "ft";

export const UNIT_TO_METRES: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  // International foot, exactly 0.3048 m
  ft: 0.3048,
};

export const UNIT_LABELS: Record<LengthUnit, string> = {
  mm: "Millimetres",
  cm: "Centimetres",
  m: "Metres",
  ft: "Feet",
};

export const SQ_M_TO_SQ_FT = 1 / (0.3048 * 0.3048);

export type TileInput = {
  roomLength: number;
  roomWidth: number;
  roomUnit: LengthUnit;
  tileLength: number;
  tileWidth: number;
  tileUnit: LengthUnit;
  wastagePercent: number;
};

export type TileResult = {
  roomAreaM2: number;
  roomAreaFt2: number;
  tileAreaM2: number;
  tileAreaFt2: number;
  /** Tiles needed to cover the area exactly, rounded up */
  baseTiles: number;
  /** Tiles including the wastage allowance */
  estimatedTiles: number;
  /** estimatedTiles − baseTiles */
  additionalTiles: number;
};

export function toMetres(value: number, unit: LengthUnit): number {
  return value * UNIT_TO_METRES[unit];
}

/**
 * Round away floating point noise before ceil so that, for example,
 * 2.0000000000000004 tiles becomes 2 and not 3.
 */
function safeCeil(value: number): number {
  return Math.ceil(Math.round(value * 1e6) / 1e6);
}

export function validateTileInput(input: TileInput): string | null {
  const positives: [keyof TileInput, string][] = [
    ["roomLength", "Room length"],
    ["roomWidth", "Room width"],
    ["tileLength", "Tile length"],
    ["tileWidth", "Tile width"],
  ];
  for (const [key, label] of positives) {
    const v = input[key] as number;
    if (!Number.isFinite(v) || v <= 0) return `${label} must be a number greater than zero.`;
  }
  if (!Number.isFinite(input.wastagePercent) || input.wastagePercent < 0 || input.wastagePercent > 50) {
    return "Wastage must be between 0 and 50 percent.";
  }
  const tileArea = toMetres(input.tileLength, input.tileUnit) * toMetres(input.tileWidth, input.tileUnit);
  const roomArea = toMetres(input.roomLength, input.roomUnit) * toMetres(input.roomWidth, input.roomUnit);
  if (tileArea > roomArea) return "The tile is larger than the room. Check the units for each field.";
  return null;
}

export function calculateTiles(input: TileInput): TileResult {
  const roomAreaM2 = toMetres(input.roomLength, input.roomUnit) * toMetres(input.roomWidth, input.roomUnit);
  const tileAreaM2 = toMetres(input.tileLength, input.tileUnit) * toMetres(input.tileWidth, input.tileUnit);

  const baseTiles = safeCeil(roomAreaM2 / tileAreaM2);
  const estimatedTiles = safeCeil((roomAreaM2 * (1 + input.wastagePercent / 100)) / tileAreaM2);

  return {
    roomAreaM2,
    roomAreaFt2: roomAreaM2 * SQ_M_TO_SQ_FT,
    tileAreaM2,
    tileAreaFt2: tileAreaM2 * SQ_M_TO_SQ_FT,
    baseTiles,
    estimatedTiles,
    additionalTiles: estimatedTiles - baseTiles,
  };
}
