import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const size = { width: 180, height: 180 };

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#efeeeb" }}>
        <div style={{ width: 56, height: 56, background: "#121212" }} />
      </div>
    ),
    size,
  );
}
