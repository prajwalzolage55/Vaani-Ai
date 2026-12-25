import { ImageResponse } from "next/og";

export const alt = "VaaniAI — Complete Digital Ecosystem for Learning Sanskrit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#F8F6F1",
          color: "#171717",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "#D96B32",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            वा
          </div>
          <div style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            VaaniAI
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#D96B32",
            }}
          >
            Free Sanskrit Learning Studio
          </div>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: "900px",
            }}
          >
            Discover Sanskrit. Understand Every Sound.
          </div>
          <div style={{ fontSize: "26px", color: "#57534E", maxWidth: "820px", lineHeight: 1.4 }}>
            Pronunciation feedback, vocal tract phonetics, alphabet, multilingual translator, daily Hindu calendar, and scriptures.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E8E1D6",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#78716C",
          }}
        >
          <span>Grounded in Pāṇinīya Śikṣā</span>
          <span>vaani-ai-blue.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
