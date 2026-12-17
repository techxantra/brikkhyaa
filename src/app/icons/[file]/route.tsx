import { ImageResponse } from "next/og";
import { brandColors } from "@/lib/brand";
import { markSvg, svgDataUri } from "@/lib/brand-svg";

/**
 * App icons for the web app manifest:
 *   /icons/icon-192.png, /icons/icon-512.png, /icons/maskable-512.png
 */
const icons: Record<string, { size: number; maskable: boolean }> = {
  "icon-192.png": { size: 192, maskable: false },
  "icon-512.png": { size: 512, maskable: false },
  "maskable-512.png": { size: 512, maskable: true },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(icons).map((file) => ({ file }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const icon = icons[file];
  if (!icon) return new Response("Not found", { status: 404 });

  const { size, maskable } = icon;
  // Maskable icons keep the artwork inside the central 80% "safe zone".
  const art = Math.round(size * (maskable ? 0.56 : 0.72));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brandColors.forest,
          borderRadius: maskable ? 0 : size * 0.22,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(markSvg({ ink: brandColors.paper, pith: brandColors.glow, variant: size < 256 ? "simple" : "full" }))} width={art} height={art} alt="" />
      </div>
    ),
    { width: size, height: size },
  );
}
