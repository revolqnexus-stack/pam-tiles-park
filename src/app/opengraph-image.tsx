import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "PAM Tiles Park and PAM Elegante, Kerala. Surfaces that shape the way you live.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const serif = await readFile(join(process.cwd(), "src/assets/PlayfairDisplay-Regular.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#252522", color: "#faf9f6", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 22, letterSpacing: 8 }}>
            <span style={{ fontFamily: "Playfair", fontSize: 40, letterSpacing: 0 }}>PAM Tiles Park</span>
            <span style={{ fontSize: 16, color: "#d6d0c5", marginTop: 8, letterSpacing: 6 }}>TILES · SANITARYWARE · KERALA</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Playfair", fontSize: 76, lineHeight: 1.05 }}>
            <span>Surfaces that shape</span>
            <span>the way you live.</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 220, marginLeft: 48 }}>
          <div style={{ flex: 2, background: "#d6d0c5" }} />
          <div style={{ display: "flex", gap: 16, flex: 1 }}>
            <div style={{ flex: 1, background: "#a38b68" }} />
            <div style={{ flex: 1, background: "#555c4a" }} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Playfair", data: serif, weight: 400, style: "normal" }] },
  );
}
