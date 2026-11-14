import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "ASNPedia — Tryout SKD CPNS dengan latihan TWK, TIU, TKP, dan pembahasan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const heroImage = await readFile(join(process.cwd(), "public", "tryout-hero-blue.png"));
  const heroImageDataUrl = `data:image/png;base64,${heroImage.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#DCEBFA",
        }}
      >
        <img
          src={heroImageDataUrl}
          alt=""
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            background:
              "linear-gradient(180deg, rgba(8, 34, 68, 0.02) 34%, rgba(8, 34, 68, 0.30) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 300,
            bottom: 48,
            width: 452,
            display: "flex",
            flexDirection: "column",
            padding: "22px 26px 24px",
            borderRadius: 24,
            border: "1px solid rgba(255, 255, 255, 0.36)",
            background: "rgba(8, 40, 79, 0.95)",
            color: "#FFFFFF",
            boxShadow: "0 18px 55px rgba(6, 25, 51, 0.24)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 12,
                background: "#1769AA",
                color: "#FFFFFF",
                fontSize: 23,
                fontWeight: 800,
              }}
            >
              A
            </div>
            <div style={{ display: "flex", fontSize: 23, fontWeight: 800, letterSpacing: -0.5 }}>
              ASN<span style={{ color: "#8CCAFF" }}>Pedia</span>
            </div>
            <div
              style={{
                display: "flex",
                marginLeft: "auto",
                padding: "7px 11px",
                borderRadius: 999,
                background: "rgba(255, 255, 255, 0.12)",
                color: "#DCEEFF",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1,
              }}
            >
              PERSIAPAN SKD
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 16,
              fontSize: 38,
              lineHeight: 1.08,
              fontWeight: 800,
              letterSpacing: -1,
            }}
          >
            <span>Tryout SKD CPNS</span>
            <span style={{ color: "#8CCAFF" }}>lebih terarah</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 14 }}>
            <div style={{ display: "flex", fontSize: 17, fontWeight: 700, color: "#FFFFFF" }}>
              TWK <span style={{ color: "#8CCAFF" }}>•</span> TIU <span style={{ color: "#8CCAFF" }}>•</span> TKP
            </div>
            <div style={{ width: 1, height: 18, background: "rgba(255, 255, 255, 0.38)" }} />
            <div style={{ display: "flex", fontSize: 15, color: "#DCEEFF" }}>Skor &amp; pembahasan</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
