import { toast } from "sonner";

export function confirmToast({
  message,
  confirmLabel = "Delete",
  onConfirm,
}: {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
}) {
  toast(message, {
    duration: 8000,
    action: {
      label: confirmLabel,
      onClick: () => {
        void onConfirm();
      },
    },
    cancel: {
      label: "Cancel",
      onClick: () => {},
    },
  });
}
