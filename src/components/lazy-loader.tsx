import { useEffect, useState } from "react";

type LazyLoaderProps = {
  show?: boolean;
  delay?: number;
  fallback: React.ReactNode;
  children: React.ReactNode;
};

const LazyLoader = ({
  show = false,
  delay = 0,
  fallback,
  children
}: LazyLoaderProps) => {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (!show) {
      setShowLoader(false);
      return;
    }
    if (delay === 0) {
      setShowLoader(true);
    } else {
      timeout = setTimeout(() => setShowLoader(true), delay);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [show, delay]);

  if (!show) {
    return <>{children}</>
  }

  return <>{showLoader ? fallback : children}</>;
};

export default LazyLoader;
