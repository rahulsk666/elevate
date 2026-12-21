import { useEffect, useState } from "react";
import { useIsFetching } from "@tanstack/react-query";

export function PageFetchIndicator() {
  const fetching = useIsFetching();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (fetching === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 300);

    return () => {
      window.clearTimeout(timer);
      setVisible(false);
    };
  }, [fetching]);

  if (!visible || fetching === 0) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
      role="status"
      aria-live="polite"
      aria-label="Loading page data"
    >
      <div className="h-1 w-full overflow-hidden bg-primary/15">
        <div className="h-full w-1/3 animate-pulse bg-primary" />
      </div>
    </div>
  );
}
