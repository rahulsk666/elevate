import { useEffect, useState } from "react";

export const RESEND_COOLDOWN_SECONDS = 60;

export function useResendCooldown(seconds = RESEND_COOLDOWN_SECONDS) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [remaining]);

  return {
    remaining,
    coolingDown: remaining > 0,
    start: () => setRemaining(seconds),
  };
}
