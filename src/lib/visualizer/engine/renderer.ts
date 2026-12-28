import type { RoomAnalysis } from "./contract";
import { FRAG, VERT } from "./shader";

export type TileParams = {
  /** Real tile face size */
  widthMm: number;
  heightMm: number;
  jointMm: number;
  /** sRGB 0..255 */
  grout: [number, number, number];
  rotationDeg: number;
  offsetMm: [number, number];
  /** Calibration multiplier when the photo's scale estimate is off */
  scale: number;
  /** 0 matte, about 0.6 polished */
  gloss: number;
  brightness: number;
};

export const defaultParams: TileParams = {
  widthMm: 600,
  heightMm: 600,
  jointMm: 2,
  grout: [158, 154, 148],
  rotationDeg: 0,
  offsetMm: [0, 0],
  scale: 1,
  gloss: 0.35,
  brightness: 1,
};

/** What to draw on one surface; `tile` null leaves the photo as it is */
export type SurfaceLayer = {
  tileKey: string | null;
  params: TileParams;
  tint: boolean;
};

const srgbToLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};

export async function decodeDataUrl(dataUrl: string): Promise<ImageBitmap> {
  const blob = await (await fetch(dataUrl)).blob();
  return createImageBitmap(blob, {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

type Surf = { H: Float32Array; mask: WebGLTexture };

/**
 * WebGL2 renderer. The room is uploaded once; changing a tile, a parameter
 * or a mask only re-runs a few full screen draws (milliseconds).
 */
export class TileRenderer {
  readonly gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private photo: WebGLTexture;
  private shade: WebGLTexture;
  private high: WebGLTexture;
  private surfaces: Surf[] = [];
  private tiles = new Map<string, WebGLTexture>();
  private loc = new Map<string, WebGLUniformLocation | null>();
  private size: [number, number] = [1, 1];
  private aniso: EXT_texture_filter_anisotropic | null;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      antialias: false,
    });
    if (!gl) throw new Error("WebGL2 is not available in this browser.");
    this.gl = gl;
    this.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    this.prog = this.link();
    this.photo = gl.createTexture()!;
    this.shade = gl.createTexture()!;
    this.high = gl.createTexture()!;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    // One triangle covering the screen
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(this.prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  }

  private link(): WebGLProgram {
    const gl = this.gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(`Shader: ${gl.getShaderInfoLog(s)}`);
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(`Program: ${gl.getProgramInfoLog(p)}`);
    return p;
  }

  private u(name: string) {
    if (!this.loc.has(name))
      this.loc.set(name, this.gl.getUniformLocation(this.prog, name));
    return this.loc.get(name)!;
  }

  private upload(
    t: WebGLTexture,
    img: TexImageSource,
    kind: "srgb" | "data" | "tile",
  ) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      kind === "data" ? gl.RGBA8 : gl.SRGB8_ALPHA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      img,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (kind === "tile") {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      if (this.aniso) {
        const max = gl.getParameter(
          this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT,
        ) as number;
        gl.texParameterf(
          gl.TEXTURE_2D,
          this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, max),
        );
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
  }

  /** Upload the photo, lighting maps and every surface's mask. */
  async setRoom(photo: ImageBitmap, analysis: RoomAnalysis) {
    const [shade, high, ...masks] = await Promise.all([
      decodeDataUrl(analysis.lighting.shading),
      decodeDataUrl(analysis.lighting.highlights),
      ...analysis.surfaces.map((s) => decodeDataUrl(s.mask)),
    ]);
    // The photo is drawn at the analysis resolution so pixels line up with H
    const c = new OffscreenCanvas(analysis.width, analysis.height);
    c.getContext("2d")!.drawImage(photo, 0, 0, analysis.width, analysis.height);
    this.upload(this.photo, c, "srgb");
    this.upload(this.shade, shade, "data");
    this.upload(this.high, high, "data");
    for (const s of this.surfaces) this.gl.deleteTexture(s.mask);
    this.surfaces = analysis.surfaces.map((s, i) => {
      const t = this.gl.createTexture()!;
      this.upload(t, masks[i], "data");
      const h = s.homography;
      // GLSL matrices are column major: transpose the row major homography
      return {
        mask: t,
        H: new Float32Array([
          h[0],
          h[3],
          h[6],
          h[1],
          h[4],
          h[7],
          h[2],
          h[5],
          h[8],
        ]),
      };
    });
    for (const b of [shade, high, ...masks]) b.close();
    this.canvas.width = analysis.width;
    this.canvas.height = analysis.height;
    this.size = [analysis.width, analysis.height];
    this.gl.viewport(0, 0, analysis.width, analysis.height);
  }

  /** Replace one surface's mask, for example after a brush stroke. */
  setMask(index: number, mask: TexImageSource) {
    const s = this.surfaces[index];
    if (s) this.upload(s.mask, mask, "data");
  }

  /** Upload a tile face once; later surfaces reuse it by key. */
  setTile(key: string, img: TexImageSource) {
    let t = this.tiles.get(key);
    if (!t) {
      t = this.gl.createTexture()!;
      this.tiles.set(key, t);
    }
    this.upload(t, img, "tile");
  }

  hasTile(key: string) {
    return this.tiles.has(key);
  }

  render(layers: SurfaceLayer[], view: { splitPx?: number } = {}) {
    const gl = this.gl;
    gl.useProgram(this.prog);
    const bind = (unit: number, name: string, t: WebGLTexture | undefined) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t ?? null);
      gl.uniform1i(this.u(name), unit);
    };
    bind(0, "uPhoto", this.photo);
    bind(2, "uShade", this.shade);
    bind(3, "uHigh", this.high);
    gl.uniform2f(this.u("uSize"), ...this.size);

    gl.disable(gl.BLEND);
    gl.uniform1i(this.u("uPass"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.uniform1i(this.u("uPass"), 1);
    gl.uniform1f(this.u("uSplit"), view.splitPx ?? -1);
    // Walls first, floor last: the floor mask wins where they touch
    const order = layers
      .map((l, i) => i)
      .sort((a, b) => Number(a === 0) - Number(b === 0));
    for (const i of order) {
      const l = layers[i];
      const s = this.surfaces[i];
      if (!s || (!l.tileKey && !l.tint)) continue;
      const p = l.params;
      bind(1, "uMask", s.mask);
      bind(4, "uTile", l.tileKey ? this.tiles.get(l.tileKey) : undefined);
      gl.uniformMatrix3fv(this.u("uH"), false, s.H);
      gl.uniform2f(this.u("uTileM"), p.widthMm / 1000, p.heightMm / 1000);
      gl.uniform1f(this.u("uJoint"), p.jointMm / 1000);
      gl.uniform3f(
        this.u("uGrout"),
        ...(p.grout.map(srgbToLinear) as [number, number, number]),
      );
      gl.uniform1f(this.u("uRot"), (p.rotationDeg * Math.PI) / 180);
      gl.uniform2f(
        this.u("uOffset"),
        p.offsetMm[0] / 1000,
        p.offsetMm[1] / 1000,
      );
      gl.uniform1f(this.u("uScale"), p.scale);
      gl.uniform1f(this.u("uGloss"), p.gloss);
      gl.uniform1f(this.u("uBright"), p.brightness);
      gl.uniform1f(
        this.u("uHasTile"),
        l.tileKey && this.tiles.has(l.tileKey) ? 1 : 0,
      );
      gl.uniform1f(this.u("uTint"), l.tint ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
  }

  toBlob(): Promise<Blob | null> {
    return new Promise((r) => this.canvas.toBlob(r, "image/jpeg", 0.92));
  }

  dispose() {
    const gl = this.gl;
    for (const t of [
      this.photo,
      this.shade,
      this.high,
      ...this.surfaces.map((s) => s.mask),
      ...this.tiles.values(),
    ])
      gl.deleteTexture(t);
    gl.deleteProgram(this.prog);
  }
}
