/**
 * Editable surface masks for brush and eraser corrections, with undo and
 * redo. One 2D canvas per surface at the analysis resolution; the renderer
 * re-uploads it after each stroke segment.
 */
const HISTORY = 12;

export class MaskEditor {
  readonly canvases: OffscreenCanvas[];
  private ctx: OffscreenCanvasRenderingContext2D[];
  private undoStack: { i: number; data: ImageData }[] = [];
  private redoStack: { i: number; data: ImageData }[] = [];
  private last: { x: number; y: number } | null = null;

  constructor(
    masks: ImageBitmap[],
    readonly width: number,
    readonly height: number,
  ) {
    this.canvases = masks.map((m) => {
      const c = new OffscreenCanvas(width, height);
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(m, 0, 0, width, height);
      return c;
    });
    this.ctx = this.canvases.map((c) =>
      c.getContext("2d", { willReadFrequently: true })!,
    );
  }

  private snapshot(i: number) {
    this.undoStack.push({
      i,
      data: this.ctx[i].getImageData(0, 0, this.width, this.height),
    });
    if (this.undoStack.length > HISTORY) this.undoStack.shift();
    this.redoStack = [];
  }

  /** Start a stroke at image pixel (x, y). */
  begin(i: number, x: number, y: number, radius: number, add: boolean) {
    this.snapshot(i);
    this.last = { x, y };
    this.dab(i, x, y, x, y, radius, add);
  }

  move(i: number, x: number, y: number, radius: number, add: boolean) {
    const from = this.last ?? { x, y };
    this.dab(i, from.x, from.y, x, y, radius, add);
    this.last = { x, y };
  }

  end() {
    this.last = null;
  }

  private dab(
    i: number,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r: number,
    add: boolean,
  ) {
    const g = this.ctx[i];
    g.save();
    // Painting fills the mask white, erasing paints it black; a soft
    // shadow gives a two pixel antialiased edge
    g.globalCompositeOperation = "source-over";
    g.strokeStyle = g.fillStyle = add ? "#fff" : "#000";
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = r * 2;
    g.shadowColor = add ? "#fff" : "#000";
    g.shadowBlur = 2;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.restore();
  }

  /** Paint a whole extra mask in (for example the rug) as one undoable step. */
  addMask(i: number, extra: ImageBitmap) {
    this.snapshot(i);
    const g = this.ctx[i];
    g.save();
    g.globalCompositeOperation = "lighten";
    g.drawImage(extra, 0, 0, this.width, this.height);
    g.restore();
  }

  /** Remove another surface's pixels from this one (one undoable step). */
  subtract(i: number, other: number) {
    this.snapshot(i);
    const g = this.ctx[i];
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.drawImage(this.canvases[other], 0, 0);
    g.restore();
    // destination-out leaves transparency; flatten back to black and white
    g.save();
    g.globalCompositeOperation = "destination-over";
    g.fillStyle = "#000";
    g.fillRect(0, 0, this.width, this.height);
    g.restore();
  }

  undo(): number | null {
    const s = this.undoStack.pop();
    if (!s) return null;
    this.redoStack.push({
      i: s.i,
      data: this.ctx[s.i].getImageData(0, 0, this.width, this.height),
    });
    this.ctx[s.i].putImageData(s.data, 0, 0);
    return s.i;
  }

  redo(): number | null {
    const s = this.redoStack.pop();
    if (!s) return null;
    this.undoStack.push({
      i: s.i,
      data: this.ctx[s.i].getImageData(0, 0, this.width, this.height),
    });
    this.ctx[s.i].putImageData(s.data, 0, 0);
    return s.i;
  }

  get canUndo() {
    return this.undoStack.length > 0;
  }

  get canRedo() {
    return this.redoStack.length > 0;
  }
}
