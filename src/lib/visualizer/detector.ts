import type { Calibration } from "./rooms";

/**
 * Extension point for automatic surface detection.
 *
 * Today the visualiser uses ManualDetector: the visitor drags four corners to
 * outline the floor. A future service (for example a segmentation model
 * behind POST /api/visualizer/detect) can implement this interface and return
 * a calibrated outline, or a full rendered image, without changing the UI.
 *
 * Any such service must disclose that photos are sent to a server and must
 * never store them without consent.
 */
export interface SurfaceDetector {
  readonly kind: "manual" | "remote";
  /** Returns an outline for the floor, or null when the visitor should mark it by hand. */
  detect(photo: Blob, roomType: string): Promise<Calibration | null>;
}

export const manualDetector: SurfaceDetector = {
  kind: "manual",
  async detect() {
    return null;
  },
};
