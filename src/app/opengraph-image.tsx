/* eslint-disable @next/next/no-img-element -- ImageResponse (Satori) ne prend en charge que <img>, pas next/image. */
import { ImageResponse } from "next/og";
import { BRAND_GRADIENT, getBrandSymbolDataUri } from "@/lib/brand-image";
import { SHARE_IMAGE_ALT } from "@/lib/seo";

export const alt = SHARE_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const symbol = await getBrandSymbolDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#eef4ff",
          backgroundColor: "#050b18",
          backgroundImage:
            "radial-gradient(circle at 85% 10%, rgba(27,79,209,0.55), transparent 45%), radial-gradient(circle at 95% 90%, rgba(107,47,214,0.45), transparent 45%), radial-gradient(circle at 0% 100%, rgba(15,108,140,0.35), transparent 40%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <img src={symbol} width={98} height={77} style={{ borderRadius: 16 }} alt="" />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", fontSize: 46, fontWeight: 800, letterSpacing: -1 }}>
              <span>IA&nbsp;</span>
              <span
                style={{
                  backgroundImage: BRAND_GRADIENT,
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                CAMP
              </span>
              <span>&nbsp;CI</span>
            </div>
            <div style={{ display: "flex", fontSize: 17, letterSpacing: 4, color: "#9aabc4" }}>
              APPRENDRE · CRÉER · INNOVER · ENSEMBLE
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Ici, on pratique
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              backgroundImage: "linear-gradient(100deg, #45dcf2 0%, #5b9dff 50%, #c08bff 100%)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            l’intelligence artificielle.
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#c8d5e8", marginTop: 6 }}>
            Formation · Innovation · Opportunités
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#9aabc4" }}>
            <span>Yamoussoukro · Côte d’Ivoire</span>
            <span style={{ color: "#45dcf2" }}>Rejoindre la communauté →</span>
          </div>
          <div style={{ display: "flex", height: 6, borderRadius: 6, backgroundImage: BRAND_GRADIENT }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
