import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The OG image routes read these fonts from disk at runtime.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./src/assets/fonts/**/*"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Keep links to the old static site working.
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/allservices.html", destination: "/services", permanent: true },
      // There is no separate solution-builder page.
      { source: "/build", destination: "/services", permanent: true },
    ];
  },
};

export default nextConfig;
