/* eslint-disable @next/next/no-img-element -- ImageResponse (Satori) ne prend en charge que <img>, pas next/image. */
import { ImageResponse } from "next/og";
import { getBrandSymbolDataUri } from "@/lib/brand-image";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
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
          borderRadius: 14,
          backgroundColor: "#050b18",
        }}
      >
        <img src={symbol} width={56} height={44} alt="" />
      </div>
    ),
    { ...size },
  );
}
