/* eslint-disable @next/next/no-img-element -- ImageResponse (Satori) ne prend en charge que <img>, pas next/image. */
import { ImageResponse } from "next/og";
import { getBrandSymbolDataUri } from "@/lib/brand-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const symbol = await getBrandSymbolDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050b18",
        }}
      >
        <img src={symbol} width={150} height={118} alt="" />
      </div>
    ),
    { ...size },
  );
}
