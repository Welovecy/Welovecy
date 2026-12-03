/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  // Fonts the share image route reads from disk
  outputFileTracingIncludes: { "/api/og": ["./src/app/api/og/fonts/**"], "/buses/stop/[id]": ["./data/bus_times.json.gz"], "/listing/[id]/around": ["./data/bus_times.json.gz"] },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/data/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      // Facebook posts link to /index, which was a 404
      { source: "/index", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/where-to-stay", destination: "/stay", permanent: true },
      // Short links you can say out loud, for videos and posts. Temporary redirects, so a target can change; any ?utm tags carry over.
      { source: "/pharmacy", destination: "/pharmacies-on-duty", permanent: false },
      { source: "/bus", destination: "/buses", permanent: false },
      { source: "/taxi", destination: "/practical#taxi", permanent: false },
      { source: "/beach", destination: "/beaches", permanent: false },
      // Opens Aphrodite; /ask?q=... types the question in for the visitor
      { source: "/ask", destination: "/?ask=1", permanent: false },
    ];
  },
};

export default nextConfig;
