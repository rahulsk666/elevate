import { BrandLogo } from "@/components/BrandLogo";

type AppLoaderProps = {
  label?: string;
  fullScreen?: boolean;
};

export function AppLoader({
  label = "Loading Elevate...",
  fullScreen = true,
}: AppLoaderProps) {
  return (
    <div
      className={
        fullScreen
          ? "min-h-screen flex items-center justify-center bg-background px-4"
          : "flex items-center justify-center py-16"
      }
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative">
          <BrandLogo size="lg" wordmark={false} />
          <span className="absolute -inset-2 rounded-[1.25rem] border-2 border-primary/20 border-t-primary animate-spin" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-fredoka text-xl">Elevate</p>
          {label ? (
            <p className="text-sm text-muted-foreground">{label}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
