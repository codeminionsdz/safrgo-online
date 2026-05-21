const r2PublicBaseUrl = process.env.R2_PUBLIC_BASE_URL || ""
let r2PublicHostname = ""

try {
  if (r2PublicBaseUrl) {
    r2PublicHostname = new URL(r2PublicBaseUrl).hostname
  }
} catch {
  r2PublicHostname = ""
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        protocol: "https",
        hostname: "*.r2.cloudflarestorage.com",
      },
      ...(r2PublicHostname
        ? [
            {
              protocol: "https",
              hostname: r2PublicHostname,
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "cdn.example.com",
      },
      {
        protocol: "https",
        hostname: "imgs.search.brave.com",
      },
    ],
  },
}

export default nextConfig
