import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { mark: "h-8 w-8 rounded-lg", icon: "h-4 w-4", text: "text-xl" },
  md: { mark: "h-10 w-10 rounded-xl", icon: "h-5 w-5", text: "text-2xl" },
  lg: { mark: "h-14 w-14 rounded-2xl", icon: "h-7 w-7", text: "text-3xl" },
} as const;

type BrandLogoProps = {
  size?: keyof typeof sizes;
  wordmark?: boolean;
  className?: string;
};

export function BrandLogo({
  size = "md",
  wordmark = true,
  className,
}: BrandLogoProps) {
  const scale = sizes[size];

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "bg-primary text-primary-foreground flex shrink-0 items-center justify-center",
          scale.mark
        )}
        aria-hidden="true"
      >
        <BookOpen className={scale.icon} />
      </span>
      {wordmark ? (
        <span className={cn("font-fredoka font-semibold leading-none", scale.text)}>
          Elevate
        </span>
      ) : null}
    </span>
  );
}
