import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tokenSchema = z.string().max(64);

export const getStopAlertsInfo = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: tokenSchema }).parse(d))
  .handler(async ({ data }) => {
    const { readStopToken } = await import("./stop-alerts.server");
    return readStopToken(data.token);
  });

export const stopAlertsAction = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: tokenSchema, action: z.enum(["record", "never", "report"]), details: z.string().max(1000).default("") }).parse(d))
  .handler(async ({ data }) => {
    const { getRequestIP } = await import("@tanstack/react-start/server");
    const { enforceTokenLimit } = await import("./token-limit.server");
    try { await enforceTokenLimit(data.token, getRequestIP({ xForwardedFor: true }) ?? "unknown", "link"); }
    catch { return { ok: false as const, error: "Too many requests. Please wait 15 minutes and try again." }; }
    const { performStopAction } = await import("./stop-alerts.server");
    return performStopAction(data.token, data.action, data.details);
  });
