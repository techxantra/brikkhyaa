import { ImageResponse } from "next/og";
import { brandColors } from "@/lib/brand";
import { markSvg, svgDataUri } from "@/lib/brand-svg";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: brandColors.forest }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(markSvg({ ink: brandColors.paper, pith: brandColors.glow }))} width={132} height={132} alt="" />
      </div>
    ),
    size,
  );
}
