/**
 * Tile shader. Same maths as visualiser-engine/engine/render_ref.py, so the
 * Python reference renders and the browser agree:
 *
 *   q   = H p                         plane coordinates in metres
 *   q'  = R(rot) (q * scale) + offset
 *   one period = joint centred on 0, then the tile face
 *   colour = tile texture (or grout inside the joint), in linear light
 *   lit = colour * shading * brightness + highlights * gloss
 *
 * Drawn in passes: pass 0 draws the photo, then one pass per surface blends
 * its tiles over the photo with the surface mask as alpha. Photo and tile
 * textures are sRGB, so sampling returns linear values; output is sRGB.
 */
export const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
uniform vec2 uSize;
out vec2 vPx;
void main() {
  vec2 t = aPos * 0.5 + 0.5;
  // Image pixels: x right, y down
  vPx = vec2(t.x, 1.0 - t.y) * uSize;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPx;
uniform sampler2D uPhoto;
uniform sampler2D uMask;
uniform sampler2D uShade;
uniform sampler2D uHigh;
uniform sampler2D uTile;
uniform int uPass;          // 0 photo, 1 surface
uniform mat3 uH;
uniform vec2 uSize;
uniform vec2 uTileM;
uniform float uJoint;
uniform vec3 uGrout;
uniform float uRot;
uniform vec2 uOffset;
uniform float uScale;
uniform float uGloss;
uniform float uBright;
uniform float uHasTile;
uniform float uTint;        // 0..1 bronze wash marking this surface
uniform float uSplit;       // pixels left of this x show the original photo
out vec4 outColor;

float jointCover(float l, float period, float foot) {
  float d = min(l, period - l);
  return clamp((uJoint * 0.5 - d) / max(foot, 1e-6) + 0.5, 0.0, 1.0);
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

void main() {
  vec2 uv = vPx / uSize;
  if (uPass == 0) {
    outColor = vec4(toSrgb(texture(uPhoto, uv).rgb), 1.0);
    return;
  }
  if (uSplit >= 0.0 && vPx.x < uSplit) discard;
  float a = texture(uMask, uv).r;
  if (a <= 0.0) discard;

  vec3 photo = texture(uPhoto, uv).rgb;
  vec3 result = photo;
  vec3 q = uH * vec3(vPx, 1.0);
  if (uHasTile > 0.5 && q.z > 1e-9) {
    vec2 p = q.xy / q.z * uScale;
    float c = cos(uRot), s = sin(uRot);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uOffset;

    vec2 period = uTileM + uJoint;
    vec2 l = mod(p, period);
    vec2 foot = abs(dFdx(p)) + abs(dFdy(p));
    float g = uJoint > 0.0 ? max(jointCover(l.x, period.x, foot.x), jointCover(l.y, period.y, foot.y)) : 0.0;

    vec2 tc = clamp((l - uJoint * 0.5) / uTileM, 0.0, 1.0);
    // Gradients from the continuous coordinate, so mip selection does not
    // jump at every tile edge where the wrapped coordinate resets
    vec2 cont = p / uTileM;
    vec3 tile = textureGrad(uTile, tc, dFdx(cont), dFdy(cont)).rgb;
    vec3 col = mix(tile, uGrout, g);

    float sh = texture(uShade, uv).r;
    sh = sh * sh * 3.0;
    float hl = texture(uHigh, uv).r;
    hl = hl * hl;
    result = col * sh * uBright + hl * uGloss;
  }
  result = mix(result, vec3(0.62, 0.42, 0.24), uTint * 0.45);
  bool visible = uHasTile > 0.5 || uTint > 0.0;
  outColor = vec4(toSrgb(result), visible ? a : 0.0);
}`;
