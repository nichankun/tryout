import { ImageResponse } from "next/og";

export const alt = "ASNPedia — Simulasi CAT & Tryout SKD CPNS Online";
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
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #1270A0 0%, #1A8CC8 42%, #269DD8 78%, #1E8EC4 100%)",
          color: "#FFFFFF",
          position: "relative",
        }}
      >
        {/* Left: Brand Shield Mark & Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 590,
            gap: 22,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="52" height="52" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="14" fill="#FFFFFF" />
              <path
                d="M24 9.5 35.5 13.8c.6.2 1 .8 1 1.4v8c0 7.4-5.7 12.8-12.5 15.3C17.2 36 11.5 30.6 11.5 23.2v-8c0-.6.4-1.2 1-1.4L24 9.5Z"
                fill="#1A8CC8"
              />
              <path
                d="m18.2 24.3 3.9 3.9 8.1-8.5"
                stroke="#FFFFFF"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: -0.6 }}>
              ASNPedia
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 16px",
              borderRadius: 999,
              border: "1px solid rgba(255, 255, 255, 0.35)",
              background: "rgba(255, 255, 255, 0.14)",
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 1.6,
            }}
          >
            SIMULASI CAT · SKD CPNS
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 52,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.4,
            }}
          >
            <span>Tryout SKD CPNS</span>
            <span>Online Lebih Terarah</span>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 21,
              lineHeight: 1.45,
              color: "rgba(255, 255, 255, 0.9)",
            }}
          >
            Latihan TWK, TIU, dan TKP berbasis waktu 100 menit dengan skor otomatis dan pembahasan lengkap.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginTop: 4,
              fontSize: 16,
              fontWeight: 700,
              color: "rgba(255, 255, 255, 0.92)",
            }}
          >
            <span>110 Soal CAT</span>
            <span style={{ opacity: 0.6 }}>·</span>
            <span>TWK · TIU · TKP</span>
            <span style={{ opacity: 0.6 }}>·</span>
            <span>asnpedia.kelonika.my.id</span>
          </div>
        </div>

        {/* Right: Clean SIMULASI CAT Preview Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 420,
            background: "#FFFFFF",
            color: "#1E293B",
            borderRadius: 24,
            padding: 26,
            boxShadow: "0 28px 60px rgba(8, 35, 58, 0.32)",
            border: "1px solid rgba(255, 255, 255, 0.9)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 14,
              borderBottom: "1px solid #E2E8F0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "#1270A0", letterSpacing: 1 }}>
              <div style={{ width: 9, height: 9, borderRadius: 999, background: "#269DD8", display: "flex" }} />
              <span>SIMULASI CAT</span>
            </div>
            <div
              style={{
                display: "flex",
                padding: "4px 10px",
                borderRadius: 8,
                background: "#F0F9FF",
                border: "1px solid #BAE6FD",
                fontSize: 14,
                fontWeight: 700,
                color: "#1270A0",
              }}
            >
              98:42
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ display: "flex", padding: "5px 12px", borderRadius: 8, background: "#269DD8", color: "#FFFFFF", fontSize: 12, fontWeight: 700 }}>
                TWK
              </div>
              <div style={{ display: "flex", padding: "5px 12px", borderRadius: 8, background: "#F1F5F9", color: "#64748B", fontSize: 12, fontWeight: 700 }}>
                TIU
              </div>
              <div style={{ display: "flex", padding: "5px 12px", borderRadius: 8, background: "#F1F5F9", color: "#64748B", fontSize: 12, fontWeight: 700 }}>
                TKP
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 12, fontWeight: 600, color: "#64748B" }}>
              Soal 14/110
            </div>
          </div>

          <div style={{ display: "flex", marginTop: 14, fontSize: 14, fontWeight: 600, color: "#334155", lineHeight: 1.4 }}>
            Penerapan prinsip keadilan dalam pelayanan publik tercermin melalui...
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <div style={{ display: "flex", width: 22, height: 22, borderRadius: 999, background: "#E2E8F0", color: "#64748B", fontSize: 11, fontWeight: 700, alignItems: "center", justifyContent: "center" }}>A</div>
              <div style={{ display: "flex", height: 8, width: 210, borderRadius: 4, background: "#E2E8F0" }} />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, background: "#F0F9FF", border: "1.5px solid #269DD8" }}>
              <div style={{ display: "flex", width: 22, height: 22, borderRadius: 999, background: "#269DD8", color: "#FFFFFF", fontSize: 11, fontWeight: 700, alignItems: "center", justifyContent: "center" }}>B</div>
              <div style={{ display: "flex", fontSize: 13, fontWeight: 700, color: "#1270A0" }}>
                Melayani warga setara tanpa diskriminasi
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <div style={{ display: "flex", width: 22, height: 22, borderRadius: 999, background: "#E2E8F0", color: "#64748B", fontSize: 11, fontWeight: 700, alignItems: "center", justifyContent: "center" }}>C</div>
              <div style={{ display: "flex", height: 8, width: 185, borderRadius: 4, background: "#E2E8F0" }} />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 18,
              paddingTop: 12,
              borderTop: "1px solid #E2E8F0",
              fontSize: 12,
              fontWeight: 700,
              color: "#64748B",
            }}
          >
            <span>Skor &amp; Pembahasan</span>
            <span style={{ color: "#1270A0" }}>Otomatis</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
