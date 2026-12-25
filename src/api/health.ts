import api from "@/lib/axios";

// Fire-and-forget liveness ping to wake a sleeping Render server.
export function wakeServer(): void {
  void api
    .get<{ status: string }>("/health", {
      timeout: 60_000,
      params: { _: Date.now() },
    })
    .catch(() => {});
}
