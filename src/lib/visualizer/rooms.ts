import type { Quad } from "./perspective";

/** Fractions of the photo (0 to 1). Order: far left, far right, near right, near left. */
export type MaskFractions = Quad;

export type Calibration = {
  mask: MaskFractions;
  /** How much wider the near edge is in reality (0 = viewed from straight above) */
  perspective: number;
  /** Depth of the plane relative to its width */
  depth: number;
  /** Real width of the marked area along its near edge, in metres */
  nearWidthM: number;
};

export type SampleRoom = {
  id: string;
  name: string;
  image: string;
  width: number;
  height: number;
  calibration: Calibration;
};

/**
 * Sample rooms with the clear floor area pre marked, so visitors can try the
 * visualiser before uploading their own photo. Illustrative Unsplash images.
 */
export const sampleRooms: SampleRoom[] = [
  {
    id: "corridor",
    name: "Studio corridor",
    image: "commercialCorridor",
    width: 2301,
    height: 1536,
    calibration: {
      mask: [
        { x: 0, y: 0.668 },
        { x: 1, y: 0.668 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
      perspective: 0.9,
      depth: 0.55,
      nearWidthM: 3.2,
    },
  },
  {
    id: "hall",
    name: "Entrance hall",
    image: "hallHerringbone",
    width: 3240,
    height: 5760,
    calibration: {
      mask: [
        { x: 0, y: 0.762 },
        { x: 1, y: 0.762 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
      perspective: 0.4,
      depth: 0.5,
      nearWidthM: 1.8,
    },
  },
];

/** Starting outline for an uploaded photo: a generic floor in the lower part of the frame. */
export const defaultCalibration: Calibration = {
  mask: [
    { x: 0.2, y: 0.62 },
    { x: 0.8, y: 0.62 },
    { x: 0.98, y: 0.97 },
    { x: 0.02, y: 0.97 },
  ],
  perspective: 0.4,
  depth: 0.6,
  nearWidthM: 3,
};
