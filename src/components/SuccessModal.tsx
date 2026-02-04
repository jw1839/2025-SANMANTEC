import { useEffect } from "react";

export default function SuccessModal({
  open,
  message,
  onClose,
  variant = "success",
}: {
  open: boolean;
  message: string;
  onClose: () => void;
  variant?: "success" | "warning";
}) {
  const duration = 1500;

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [open, onClose]);

  if (!open) return null;

  const isWarning = variant === "warning";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl shadow-xl max-w-sm w-full text-center animate-fadeIn">
        <div className="flex justify-center mb-4">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isWarning ? "bg-orange-100" : "bg-green-100"
            }`}
          >
            <span
              className={`text-3xl ${
                isWarning ? "text-orange-600" : "text-green-600"
              }`}
            >
              ✓
            </span>
          </div>
        </div>

        <p className="text-lg font-semibold">{message}</p>
      </div>
    </div>
  );
}
