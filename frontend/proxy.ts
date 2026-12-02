import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

// Runs before every matching request. Sends "/" to "/en" or "/es" based on the
// browser's Accept-Language header (and a cookie once the user picks a language).
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next.js internals and files with an extension (favicon.ico, images).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
