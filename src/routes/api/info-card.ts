import { createFileRoute } from "@tanstack/react-router";

// Owner-side: read or save the optional info card shown only in missed-check-in alerts.
export const Route = createFileRoute("/api/info-card")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { token?: unknown; action?: unknown; card?: unknown; consent?: unknown };
        try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
        const token = typeof body.token === "string" ? body.token.trim().slice(0, 500) : "";
        if (!token) return Response.json({ error: "Authentication required" }, { status: 401 });
        const { verifyToken } = await import("@/lib/sync.server");
        let accountId: string;
        try { accountId = await verifyToken(token); } catch { return Response.json({ error: "Invalid or expired token" }, { status: 401 }); }
        const s = await import("@/lib/info-card.server");
        if (body.action === "save") return Response.json(await s.saveInfoCard(accountId, body.card, body.consent === true));
        return Response.json(await s.readInfoCard(accountId));
      },
    },
  },
});
