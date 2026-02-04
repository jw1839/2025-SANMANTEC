import React, { useEffect, useState } from "react";

export default function AmountModal({
  open,
  title,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  onConfirm: (amount: string) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");

  // 🔹 모달 열릴 때마다 입력값 초기화
  useEffect(() => {
    if (open) setAmount("");
  }, [open]);

  if (!open) return null;

  const numericAmount = Number(amount);
  const isValidAmount =
    amount.trim() !== "" && !isNaN(numericAmount) && numericAmount > 0;

  const handleConfirm = () => {
    if (!isValidAmount) return;
    onConfirm(amount.trim());
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose} // ✅ 배경 클릭 시 닫기
    >
      <div
        className="bg-white p-6 rounded-xl shadow-xl w-full max-w-sm"
        onClick={(e) => e.stopPropagation()} // ✅ 내부 클릭 보호
      >
        <h2 className="text-xl font-bold mb-4">{title}</h2>

        <input
          type="number"
          step="any"
          inputMode="decimal"
          placeholder="입금할 KAIA 금액"
          className="w-full border p-3 rounded mb-4
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleConfirm();
          }}
          aria-label="입금 금액 입력"
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition"
          >
            취소
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isValidAmount}
            className={`px-4 py-2 rounded text-white transition
              ${
                isValidAmount
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-blue-300 cursor-not-allowed"
              }`}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
