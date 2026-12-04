import { describe, expect, it } from "vitest";
import { isContactOptedOut, shouldNotifyOwner, STOP_TOKEN_PATTERN } from "./stop-alerts";

describe("contact stop-alerts rules", () => {
  it("an opted-out contact gets no alerts for that record", () => {
    expect(isContactOptedOut({ contact_email: " Sam@Example.com ", contact_opted_out_email: "sam@example.com" })).toBe(true);
  });
  it("choosing a new contact restores protection", () => {
    expect(isContactOptedOut({ contact_email: "new@example.com", contact_opted_out_email: "sam@example.com" })).toBe(false);
  });
  it("the user is notified once per opt-out", () => {
    expect(shouldNotifyOwner("2026-12-01T00:00:00Z", null)).toBe(true);
    expect(shouldNotifyOwner("2026-12-01T00:00:00Z", "2026-12-01T00:01:00Z")).toBe(false);
    expect(shouldNotifyOwner("2026-12-02T00:00:00Z", "2026-12-01T00:01:00Z")).toBe(true);
  });
  it("tokens are 256-bit base64url only", () => {
    expect(STOP_TOKEN_PATTERN.test("a".repeat(43))).toBe(true);
    expect(STOP_TOKEN_PATTERN.test("a".repeat(16))).toBe(false);
  });
});
