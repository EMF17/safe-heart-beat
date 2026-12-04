import { describe, expect, it } from "vitest";
import { confirmationResendAt, latestContactEmailBounced } from "./contact-protection";

describe("contact email protection", () => {
  it("reports bounced confirmation mail even without consent", () => {
    expect(latestContactEmailBounced([{ status: "bounced", created_at: "2026-11-26T04:30:00Z" }])).toBe(true);
  });
  it("does not treat a pending resend as recovery from a bounce", () => {
    expect(latestContactEmailBounced([
      { status: "bounced", created_at: "2026-11-26T04:30:00Z" },
      { status: "sent", created_at: "2026-11-27T04:30:00Z" },
    ])).toBe(true);
  });
  it("clears the bounce warning only after newer mail is delivered", () => {
    expect(latestContactEmailBounced([
      { status: "bounced", created_at: "2026-11-26T04:30:00Z" },
      { status: "delivered", created_at: "2026-11-27T04:30:00Z" },
    ])).toBe(false);
  });
  it("keeps confirmation resends 24 hours apart", () => {
    expect(confirmationResendAt("2026-11-26T04:30:00Z")).toBe("2026-11-27T04:30:00.000Z");
    expect(confirmationResendAt(null)).toBeNull();
  });
});
import { confirmationReminderDue, protectionState } from "./contact-protection";
describe("protection status and reminders", () => {
  const base = { confirmed: true, bounced: false, blocked: false };
  const now = Date.parse("2026-12-10T00:00:00Z");
  it("derives each state from the server record", () => {
    expect(protectionState(base, now)).toBe("protected");
    expect(protectionState({ ...base, confirmed: false }, now)).toBe("awaiting");
    expect(protectionState({ ...base, optedOut: true }, now)).toBe("opted_out");
    expect(protectionState({ ...base, blocked: true }, now)).toBe("opted_out");
    expect(protectionState({ ...base, bounced: true }, now)).toBe("bounced");
    expect(protectionState({ ...base, pausedUntil: "2026-12-11T00:00:00Z" }, now)).toBe("paused");
    expect(protectionState({ ...base, pausedUntil: "2026-12-09T00:00:00Z" }, now)).toBe("protected");
  });
  it("reminds at 24 hours and 3 days, then stops", () => {
    const first = "2026-12-09T00:00:00Z";
    expect(confirmationReminderDue([first], Date.parse("2026-12-09T23:00:00Z"))).toBe(false);
    expect(confirmationReminderDue([first], Date.parse("2026-12-10T00:00:00Z"))).toBe(true);
    expect(confirmationReminderDue([first, "2026-12-10T00:00:00Z"], Date.parse("2026-12-11T12:00:00Z"))).toBe(false);
    expect(confirmationReminderDue([first, "2026-12-10T00:00:00Z"], Date.parse("2026-12-12T00:00:00Z"))).toBe(true);
    expect(confirmationReminderDue([first, "a", "b"].slice(0, 1).concat(["2026-12-10T00:00:00Z", "2026-12-12T00:00:00Z"]), Date.parse("2026-12-20T00:00:00Z"))).toBe(false);
  });
});
