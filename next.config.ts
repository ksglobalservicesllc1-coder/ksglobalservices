// next.config.ts
import { NextConfig } from "next";
import {
  API_CONTENT_SECURITY_POLICY,
  STATIC_SECURITY_HEADERS,
} from "./lib/security-headers";

const NO_INDEX_HEADER = [
  {
    key: "X-Robots-Tag",
    value: "noindex, nofollow, noarchive",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: STATIC_SECURITY_HEADERS,
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: API_CONTENT_SECURITY_POLICY,
          },
          ...NO_INDEX_HEADER,
        ],
      },
      {
        source: "/admin/:path*",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/client/:path*",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/dashboard/:path*",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/auth/:path*",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/booking/success",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/booking/cancel",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/forms/:path*",
        headers: NO_INDEX_HEADER,
      },
      {
        source: "/events/admin/:path*",
        headers: NO_INDEX_HEADER,
      },
    ];
  },
};

export default nextConfig;
