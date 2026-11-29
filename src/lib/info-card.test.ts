import { describe, it, expect } from "vitest";
import { infoCardLines, sanitizeInfoCard } from "./info-card";

describe("info card", () => {
  const card = { keyLocation: "Under the blue pot", pets: "Cat, feed twice daily" };
  it("appears only in missed-check-in alerts", () => {
    expect(infoCardLines(card, "test", "2026-11-29T00:00:00Z")).toEqual([]);
    expect(infoCardLines(card, "missed", "2026-11-29T00:00:00Z").map((l) => l.label)).toEqual(["Spare key", "Pets"]);
  });
  it("is never shared without consent", () => {
    expect(infoCardLines(card, "missed", null)).toEqual([]);
  });
  it("drops unknown fields and markup", () => {
    expect(sanitizeInfoCard({ evil: "x", notes: "<b>hi</b>" })).toEqual({ notes: "bhi/b" });
    expect(sanitizeInfoCard({ notes: "   " })).toBeNull();
  });
});
