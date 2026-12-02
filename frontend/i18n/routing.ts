import { defineRouting } from "next-intl/routing";

// The languages the app supports. Every page lives under /en/... or /es/...
export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
});
