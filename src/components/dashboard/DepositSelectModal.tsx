import { ethers } from "ethers";
import Modal from "../Modal";

interface DepositSelectModalProps {
  open: boolean;

  // 🔹 상위(Dashboard)에서 관리되는 값
  vaultId: string;

  maintenanceDeposit: string;
  walletBalance: string;
  assetDepositError: boolean;
  setAssetDepositError: (v: boolean) => void;
  onClose: () => void;
  onSelectMaintenance: () => void;
  onSelectAsset: () => void;
}

export default function DepositSelectModal({
  open,
  vaultId, // intentionally unused (controlled by parent)
  maintenanceDeposit,
  walletBalance,
  assetDepositError,
  setAssetDepositError,
  onClose,
  onSelectMaintenance,
  onSelectAsset,
}: DepositSelectModalProps) {
  return (
    <Modal
      open={open}
      title="입금 유형 선택"
      onClose={() => {
        setAssetDepositError(false);
        onClose();
      }}
    >
      {/* ✅ 잔액 표시 (오른쪽 정렬) */}
      <div className="mb-4 text-sm text-gray-600 text-right">
        잔액:{" "}
        <span className="font-semibold text-gray-900">
          {walletBalance} KAIA
        </span>
      </div>

      <div className="space-y-3">
        {/* 예치금 입금 */}
        <button
          className="w-full bg-blue-600 text-white py-2 rounded-lg"
          onClick={() => {
            setAssetDepositError(false);
            onSelectMaintenance();
          }}
        >
          예치금 입금
        </button>

        {/* 자산 입금 */}
        <button
          className="w-full bg-gray-200 py-2 rounded-lg"
          onClick={() => {
            const minDeposit = ethers.utils.parseEther("1");
            const currentDeposit =
              ethers.BigNumber.from(maintenanceDeposit);

            if (currentDeposit.lt(minDeposit)) {
              setAssetDepositError(true);
              return;
            }

            setAssetDepositError(false);
            onSelectAsset();
          }}
        >
          자산 입금
        </button>

        {/* 에러 문구 */}
        {assetDepositError && (
          <p className="text-sm text-red-500 text-center">
            자산 입금시 최소 1 KAIA 예치금이 필요합니다.
          </p>
        )}
      </div>
    </Modal>
  );
}
