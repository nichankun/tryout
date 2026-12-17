import type { NextConfig } from "next";

function buildContentSecurityPolicy(isProduction: boolean) {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isProduction ? [] : ["'unsafe-eval'"]),
    "https://app.midtrans.com",
    "https://app.sandbox.midtrans.com",
    "https://*.midtrans.com",
    "https://*.veritrans.co.id",
    "https://*.cloudfront.net",
    "https://*.mixpanel.com",
    "https://*.google-analytics.com",
  ];

  const connectSrc = [
    "'self'",
    ...(isProduction ? [] : ["ws:", "wss:"]),
    "https://*.midtrans.com",
    "https://*.veritrans.co.id",
    "https://*.cloudfront.net",
    "https://*.mixpanel.com",
    "https://*.google-analytics.com",
  ];

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self' https://*.midtrans.com",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://*.midtrans.com https://*.cloudfront.net",
    "img-src 'self' data: blob: https://*.googleusercontent.com https://*.midtrans.com https://*.cloudfront.net",
    "font-src 'self' data: https://*.midtrans.com https://*.cloudfront.net",
    `connect-src ${connectSrc.join(" ")}`,
    "frame-src 'self' https://app.midtrans.com https://app.sandbox.midtrans.com https://*.midtrans.com https://*.veritrans.co.id",
    "worker-src 'self' blob:",
  ].join("; ");
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    const isProduction = process.env.NODE_ENV === "production";
    const baseSecurityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];

    if (isProduction) {
      baseSecurityHeaders.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
    }

    return [
      { source: "/:path*", headers: baseSecurityHeaders },
      {
        // Keep the stricter sandbox CSP on /api/question-images/* from its route handler.
        source: "/((?!api/question-images/).*)",
        headers: [
          { key: "Content-Security-Policy", value: buildContentSecurityPolicy(isProduction) },
        ],
      },
    ];
  },
};

export default nextConfig;
