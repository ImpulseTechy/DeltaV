import type { NextConfig } from "next";

const securityHeaders = [
  // Stops other sites from framing Delta V (clickjacking on checkout and admin actions).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // These two roadmaps were retired; their old pages were indexed by search engines.
  async redirects() {
    return [
      { source: "/roadmaps/ece-core/:path*", destination: "/roadmaps/electronics-engineer", permanent: false },
      { source: "/roadmaps/embedded-iot/:path*", destination: "/roadmaps/embedded-systems-engineer", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
