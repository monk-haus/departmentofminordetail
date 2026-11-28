import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

export async function GET() {
  const font = await readFile(path.join(process.cwd(), "assets", "HostGrotesk-Light.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          padding: "0 56px 60px",
          background: "#efeeeb",
          color: "#121212",
          fontFamily: "Host Grotesk",
          fontSize: 82,
          whiteSpace: "nowrap",
          lineHeight: 1,
        }}
      >
        Department of Minor Detail
      </div>
    ),
    { ...size, fonts: [{ name: "Host Grotesk", data: font, style: "normal", weight: 300 }] },
  );
}
