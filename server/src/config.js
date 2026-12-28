import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";
const requiredInProduction = ["DATABASE_URL", "SESSION_SECRET"];

if (isProduction) {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
}

export const config = {
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  sessionSecret: process.env.SESSION_SECRET || "development-only-session-secret",
  isProduction,
  // Browsers drop Secure cookies on plain http, so an http-only demo server must set COOKIE_SECURE=false.
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : isProduction,
  // Number of reverse proxies (e.g. nginx) in front of the API. Needed for correct per-client rate limits.
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  // Pharmacy opening hours are local times.
  timeZone: process.env.APP_TIME_ZONE || "Asia/Colombo",
};
