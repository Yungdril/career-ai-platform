import { describe, expect, it } from "vitest";

describe("Hirix branding configuration", () => {
  it("exposes the configured public app title", () => {
    expect(process.env.VITE_APP_TITLE).toBe("Hirix");
  });
});
