import { createFileRoute } from "@tanstack/react-router";

// TON Connect wallets fetch this public manifest; it holds no private data.
export const Route = createFileRoute("/api/public/tonconnect-manifest")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = new URL(request.url).origin;
        return Response.json(
          { url: origin, name: "Anime Airdrop", iconUrl: `${origin}/favicon.ico` },
          { headers: { "access-control-allow-origin": "*" } },
        );
      },
    },
  },
});
