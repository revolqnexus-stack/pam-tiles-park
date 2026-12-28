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

const srgbToLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};

async function decode(dataUrl: string): Promise<ImageBitmap> {
  const blob = await (await fetch(dataUrl)).blob();
  return createImageBitmap(blob, {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

/**
 * WebGL2 renderer. The room is uploaded once; changing the tile or any
 * parameter only re-runs one full screen draw (a few milliseconds).
 */
export class TileRenderer {
  readonly gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private tex: Record<
    "photo" | "mask" | "shade" | "high" | "tile",
    WebGLTexture
  >;
  private loc = new Map<string, WebGLUniformLocation | null>();
  private room: { width: number; height: number; H: Float32Array } | null =
    null;
  private hasTile = false;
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
    const mk = () => gl.createTexture()!;
    this.tex = { photo: mk(), mask: mk(), shade: mk(), high: mk(), tile: mk() };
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
    const fmt = kind === "data" ? gl.R8 : gl.SRGB8_ALPHA8;
    const src = kind === "data" ? gl.RED : gl.RGBA;
    // Data maps are greyscale PNGs; upload via RGBA then keep the red channel
    if (kind === "data") {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, src, gl.UNSIGNED_BYTE, img);
    }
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

  /** Upload the photo and analysis maps for one surface. */
  async setRoom(photo: ImageBitmap, analysis: RoomAnalysis, surfaceIndex = 0) {
    const s = analysis.surfaces[surfaceIndex];
    const [mask, shade, high] = await Promise.all([
      decode(s.mask),
      decode(analysis.lighting.shading),
      decode(analysis.lighting.highlights),
    ]);
    // The photo is drawn at the analysis resolution so pixels line up with H
    const c = new OffscreenCanvas(analysis.width, analysis.height);
    c.getContext("2d")!.drawImage(photo, 0, 0, analysis.width, analysis.height);
    this.upload(this.tex.photo, c, "srgb");
    this.upload(this.tex.mask, mask, "data");
    this.upload(this.tex.shade, shade, "data");
    this.upload(this.tex.high, high, "data");
    for (const b of [mask, shade, high]) b.close();
    this.canvas.width = analysis.width;
    this.canvas.height = analysis.height;
    this.gl.viewport(0, 0, analysis.width, analysis.height);
    // GLSL matrices are column major: transpose the row major homography
    const h = s.homography;
    this.room = {
      width: analysis.width,
      height: analysis.height,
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
  }

  /** Replace the surface mask, for example after a brush correction. */
  setMask(mask: TexImageSource) {
    this.upload(this.tex.mask, mask, "data");
  }

  setTile(img: TexImageSource | null) {
    this.hasTile = img !== null;
    if (img) this.upload(this.tex.tile, img, "tile");
  }

  render(p: TileParams, view: { showMask?: boolean; splitPx?: number } = {}) {
    if (!this.room) return;
    const gl = this.gl;
    gl.useProgram(this.prog);
    const units = ["photo", "mask", "shade", "high", "tile"] as const;
    units.forEach((k, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[k]);
      gl.uniform1i(
        this.u(
          `u${k === "shade" ? "Shade" : k === "high" ? "High" : k[0].toUpperCase() + k.slice(1)}`,
        ),
        i,
      );
    });
    gl.uniformMatrix3fv(this.u("uH"), false, this.room.H);
    gl.uniform2f(this.u("uSize"), this.room.width, this.room.height);
    gl.uniform2f(this.u("uTileM"), p.widthMm / 1000, p.heightMm / 1000);
    gl.uniform1f(this.u("uJoint"), p.jointMm / 1000);
    gl.uniform3f(
      this.u("uGrout"),
      ...(p.grout.map(srgbToLinear) as [number, number, number]),
    );
    gl.uniform1f(this.u("uRot"), (p.rotationDeg * Math.PI) / 180);
    gl.uniform2f(this.u("uOffset"), p.offsetMm[0] / 1000, p.offsetMm[1] / 1000);
    gl.uniform1f(this.u("uScale"), p.scale);
    gl.uniform1f(this.u("uGloss"), p.gloss);
    gl.uniform1f(this.u("uBright"), p.brightness);
    gl.uniform1f(this.u("uHasTile"), this.hasTile ? 1 : 0);
    gl.uniform1f(this.u("uShowMask"), view.showMask ? 1 : 0);
    gl.uniform1f(this.u("uSplit"), view.splitPx ?? -1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  toBlob(): Promise<Blob | null> {
    return new Promise((r) => this.canvas.toBlob(r, "image/jpeg", 0.92));
  }

  dispose() {
    const gl = this.gl;
    Object.values(this.tex).forEach((t) => gl.deleteTexture(t));
    gl.deleteProgram(this.prog);
  }
}
