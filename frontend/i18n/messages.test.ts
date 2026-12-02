import { describe, expect, it } from "vitest";

import en from "../messages/en.json";
import es from "../messages/es.json";

import { routing } from "./routing";

// Every key path in a messages object, e.g. "HomePage.title".
function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("messages", () => {
  it("has a messages file for every locale", () => {
    expect(Object.keys({ en, es }).sort()).toEqual([...routing.locales].sort());
  });

  it("has the same keys in English and Spanish", () => {
    expect(keyPaths(es).sort()).toEqual(keyPaths(en).sort());
  });

  it("has no empty translations", () => {
    for (const messages of [en, es]) {
      expect(JSON.stringify(messages)).not.toMatch(/:\s*""/);
    }
  });
});
