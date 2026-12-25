import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "@/components/theme-context";

export function Toaster() {
  const { theme } = useTheme();

  return (
    <SonnerToaster
      theme={theme}
      richColors
      closeButton
    />
  );
}
