export interface SecurityHeader {
  key: string;
  value: string;
}

export const STATIC_SECURITY_HEADERS: SecurityHeader[] = [
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

export const API_CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

export interface BuildCspOptions {
  nonce: string;
  isDev: boolean;
  isHttps: boolean;
}

export function buildContentSecurityPolicy({
  nonce,
  isDev,
  isHttps,
}: BuildCspOptions): string {
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Keep `script-src` before `script-src-attr` so Next.js's nonce extractor
    // (which matches `dir.startsWith("script-src")`) always reads this directive.
    `script-src 'self' 'nonce-${nonce}' https://upload-widget.cloudinary.com https://widget.cloudinary.com${isDev ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline' https://upload-widget.cloudinary.com https://widget.cloudinary.com",
    "img-src 'self' data: blob: https://res.cloudinary.com https://upload-widget.cloudinary.com https://widget.cloudinary.com https://images.unsplash.com https://*.googleusercontent.com",
    "font-src 'self' data:",
    `connect-src 'self'${isDev ? " ws: wss:" : ""} https://api.cloudinary.com https://upload-widget.cloudinary.com https://widget.cloudinary.com https://res.cloudinary.com`,
    "frame-src 'self' https://form.jotform.com https://*.jotform.com https://upload-widget.cloudinary.com https://widget.cloudinary.com",
    "worker-src 'self' blob:",
  ];

  if (isHttps) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

