import type messages from "./messages/en.json";
import type { routing } from "./i18n/routing";

// Teaches TypeScript the valid locales and message keys:
// t("HomePage.titel") becomes a type error instead of a blank on screen.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
