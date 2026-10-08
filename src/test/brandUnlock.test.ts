import { afterEach, describe, expect, it } from "vitest";
import { isBrandUnlocked } from "@/lib/brandUnlock";

afterEach(() => {
  window.history.replaceState({}, "", "/");
  sessionStorage.clear();
});

describe("public content access", () => {
  it("allows direct visitors without any URL parameter or stored unlock", () => {
    sessionStorage.clear();
    window.history.replaceState({}, "", "/w/sh-26-brn");
    expect(isBrandUnlocked()).toBe(true);
  });

  it("allows campaign visitors without requiring a secret parameter", () => {
    sessionStorage.clear();
    window.history.replaceState({}, "", "/w/sh-26-brn?utm_source=facebook");
    expect(isBrandUnlocked()).toBe(true);
  });
});