import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Modal from "../components/Modal";
import VaultStepper from "../components/dashboard/VaultStepper";

const stateLabel: Record<number, string> = {
  0: "READY (대기 상태)",
  1: "사망 서류 제출됨",
  2: "유언장 검증됨",
  3: "상속인 KYC 완료",
  4: "상속인 확인 완료",
  5: "Unlock 요청 가능",
  6: "Unlocked (상속 완료)",
  7: "서비스 일시 중지",
  8: "출금 완료",
};

/**
 * ✅ 프론트 데모용 Stepper 상태 저장 키
 * 0: 잠금됨
 * 1: 서류 검증 중
 * 2: Unlock 승인됨
 * 3: 상속 완료(추후)
 */
const VAULT_UI_STATE_KEY = "vault_ui_state";

function getVaultUiStateMap(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(VAULT_UI_STATE_KEY) || "{}");
  } catch {
    return {};
  }
}

function getVaultUiState(vaultId: string): number {
  const map = getVaultUiStateMap();
  const v = map[vaultId];
  return typeof v === "number" ? v : 0;
}

export default function VaultDetail() {
  const { id } = useParams();
  const [info, setInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 🔥 모달 상태
  const [modal, setModal] = useState({ open: false, message: "" });

  const openModal = (msg: string) => setModal({ open: true, message: msg });
  const closeModal = () => setModal({ open: false, message: "" });

  // ✅ (프론트 데모) stepper 상태
  const [uiStep, setUiStep] = useState(0);

  // ===========================
  // 🔥 백엔드에서 금고 상세 조회
  // ===========================
  const fetchVaultInfo = async () => {
    try {
      const res = await fetch(
        `https://sanmantec-backend-production.up.railway.app/vault/info?vaultId=${id}`
      );

      if (!res.ok) {
        openModal("금고 정보를 불러오지 못했습니다.");
        return;
      }

      const data = await res.json();
      setInfo(data);
    } catch (err) {
      console.error("금고 정보 조회 실패:", err);
      openModal("서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaultInfo();
  }, [id]);

  // ✅ (핵심 수정) uiStep은 항상 localStorage와 동기화 (uiStep 값에 상관없이 폴링)
  useEffect(() => {
    if (!id) return;

    // 최초 1회 즉시 반영
    setUiStep(getVaultUiState(id));

    const interval = setInterval(() => {
      const latest = getVaultUiState(id);
      setUiStep((prev) => (prev === latest ? prev : latest));
    }, 500);

    return () => clearInterval(interval);
  }, [id]);

  // ===========================
  // 🔥 로딩 화면
  // ===========================
  if (loading) {
    return <p className="text-center mt-10 text-gray-600">불러오는 중...</p>;
  }

  // ===========================
  // 🔥 금고 정보 없음
  // ===========================
  if (!info) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <Modal open={modal.open} message={modal.message} onClose={closeModal} />

        <p className="text-center mt-10 text-red-500">
          금고 정보를 찾을 수 없습니다.
        </p>

        <Link
          to="/dashboard"
          className="block text-center underline text-blue-600 mt-6"
        >
          ← 대시보드로 돌아가기
        </Link>
      </div>
    );
  }

  const canWithdraw = uiStep >= 2;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      {/* 🔥 공통 모달 */}
      <Modal open={modal.open} message={modal.message} onClose={closeModal} />

      <h1 className="text-3xl font-bold text-center">금고 상세 정보</h1>

      <p className="text-center font-medium">금고 ID: {id}</p>

      {/* ✅ 프론트 데모 Stepper */}
      <div className="bg-white border rounded shadow-sm p-4">
        <div className="font-semibold mb-2">상속 진행 단계(데모)</div>
        <VaultStepper current={uiStep} />
      </div>

      {/* 🔹 금고 정보 카드 */}
      <div className="p-4 border rounded shadow-sm space-y-2 bg-white">
        <p>
          상태:{" "}
          <span className="font-semibold">
            {stateLabel[info.state] ?? "알 수 없는 상태"}
          </span>
        </p>

        <p>소유자 지갑: {info.owner}</p>
        <p>상속인 지갑: {info.heir}</p>

        <p>
          자산 잔액:{" "}
          <span className="font-semibold">
            {(Number(info.assetBalance) / 1e18).toFixed(4)} KLAY
          </span>
        </p>

        <p>
          유지비 예치금:{" "}
          <span className="font-semibold">
            {(Number(info.maintenanceDeposit) / 1e18).toFixed(4)} KLAY
          </span>
        </p>
      </div>

      {/* ✅ 유언장 안내 카드 (기존 유지) */}
      <div className="p-4 bg-white border rounded shadow-sm space-y-2">
        <h2 className="font-semibold text-lg">유언장 안내</h2>

        <p className="text-sm text-gray-600 leading-relaxed">
          본 서비스는 유언장 자체를 보관하거나 판단하지 않습니다. 상속 절차는
          법원에서 발급한 결정문 제출을 통해서만 진행됩니다.
        </p>

        <p className="text-sm text-gray-600 leading-relaxed">
          유언장이 있는 경우, 사망 이후 유언 검인 결정문 또는 유언집행자 선임
          결정문을 발급받아야 합니다.
        </p>

        <p className="text-sm text-gray-600 leading-relaxed">
          금고 생성 후, 아래의{" "}
          <span className="font-medium">사망 서류 제출하기 (Unlock 요청)</span>{" "}
          버튼을 통해 해당 법원 결정문을 제출하면 상속 절차가 진행됩니다.
        </p>
      </div>

      {/* 🔥 Unlock 요청 버튼 — (데모) uiStep에 따라 버튼 상태 변경 */}
      {uiStep === 0 ? (
        <Link
          to={`/unlock?vaultId=${id}`}
          className="block w-full text-center bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition"
        >
          사망 서류 제출하기 (Unlock 요청)
        </Link>
      ) : uiStep === 1 ? (
        <button
          className="block w-full text-center bg-gray-300 text-gray-600 py-3 rounded cursor-not-allowed"
          disabled
        >
          서류 검증 중입니다...
        </button>
      ) : (
        <button
          className="block w-full text-center bg-gray-300 text-gray-600 py-3 rounded cursor-not-allowed"
          disabled
        >
          Unlock 승인 완료
        </button>
      )}

      {/* 🔥 (A 방식) 승인되면 출금/인출 행동 버튼을 활성화 */}
      <button
        className={`w-full py-3 rounded transition text-white ${
          canWithdraw
            ? "bg-green-600 hover:bg-green-700"
            : "bg-green-300 cursor-not-allowed"
        }`}
        disabled={!canWithdraw}
        onClick={() => {
          if (!canWithdraw) return;
          openModal("데모: Unlock 승인됨 ✅\n(출금 기능은 추후 컨트랙트 연동 예정)");
        }}
      >
        상속인이 자산 받기 (출금)
      </button>

      <Link to="/dashboard" className="block text-center underline text-blue-600">
        ← 대시보드로 돌아가기
      </Link>
    </div>
  );
}
