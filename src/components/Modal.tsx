import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  children?: ReactNode;
}

export default function Modal({
  open,
  title,
  message,
  onClose,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      {/* 🔹 배경 (클릭 차단용) */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* 🔹 실제 모달 */}
      <div
        className="relative z-10 bg-white w-80 md:w-96 rounded-xl shadow-lg p-6 animate-fadeIn pointer-events-auto"
      >
        {/* ❌ 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        {title && (
          <h2 className="text-xl font-bold mb-3 text-gray-800">
            {title}
          </h2>
        )}

        {/* 본문 */}
        {children ? (
          children
        ) : (
          <>
            {message && (
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {message}
              </p>
            )}
            <button
              onClick={onClose}
              className="mt-6 w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition"
            >
              확인
            </button>
          </>
        )}
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn {
            animation: fadeIn 0.25s ease-out;
          }
        `}
      </style>
    </div>
  );
}
