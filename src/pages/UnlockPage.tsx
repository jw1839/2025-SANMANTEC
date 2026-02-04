import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

import Modal from "../components/Modal";
import SuccessModal from "../components/SuccessModal";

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

function setVaultUiState(vaultId: string, state: number) {
  const map = getVaultUiStateMap();
  map[vaultId] = state;
  localStorage.setItem(VAULT_UI_STATE_KEY, JSON.stringify(map));
}

export default function UnlockPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);

  // 🔥 URL에서 vaultId 읽기
  const [params] = useSearchParams();
  const vaultId = params.get("vaultId");

  // 🔥 모달 상태
  const [modal, setModal] = useState({ open: false, message: "" });
  const [successModal, setSuccessModal] = useState({
    open: false,
    message: "",
  });

  // 🔥 vaultId 없으면 자동 안내 후 대시보드 이동
  useEffect(() => {
    if (!vaultId) {
      setModal({
        open: true,
        message: "잘못된 접근입니다. 금고 상세 페이지에서 다시 시도해주세요.",
      });

      setTimeout(() => {
        navigate("/dashboard");
      }, 1800);
    }
  }, [vaultId]);

  // -------------------------------
  // 🔥 제출 처리
  // -------------------------------
  const handleSubmit = async () => {
    if (!file) {
      setModal({ open: true, message: "파일을 선택해주세요." });
      return;
    }

    if (!vaultId) {
      setModal({
        open: true,
        message: "vaultId가 없습니다. 금고 상세 페이지에서 다시 시도해주세요.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("vaultId", vaultId);

    try {
      const res = await api.post("/unlock/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("서류 제출 결과:", res.data);

      // ✅ (프론트 데모) 제출 성공 시: 0->1로 변경
      setVaultUiState(vaultId, 1);

      // ✅ (프론트 데모) 5초 후 자동으로 2로 변경
      setTimeout(() => {
        setVaultUiState(vaultId, 2);
      }, 5000);

      setSuccessModal({
        open: true,
        message:
          "서류 제출 완료! 검인 판단 후 Unlock 단계로 자동 전환됩니다.",
      });

      // 2초 후 자동 이동
      setTimeout(() => {
        navigate(`/vault/${vaultId}`);
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setModal({
        open: true,
        message: err.response?.data?.message || "서류 제출 실패",
      });
    }
  };

  return (
    <div className="flex justify-center mt-10">
      {/* 🔥 공통 모달 */}
      <Modal
        open={modal.open}
        message={modal.message}
        onClose={() => setModal({ open: false, message: "" })}
      />

      {/* 🔥 성공 모달 */}
      <SuccessModal
        open={successModal.open}
        message={successModal.message}
        onClose={() => setSuccessModal({ open: false, message: "" })}
      />

      <div className="bg-white p-8 rounded-xl shadow max-w-xl w-full">
        <h1 className="text-2xl font-bold text-center mb-6">
          Unlock (검인 결정문 제출)
        </h1>

        {/* 🔥 현재 금고 ID 표시 */}
        <p className="text-center text-gray-600 mb-4">
          금고 ID:{" "}
          <strong className="text-black">{vaultId ?? "알 수 없음"}</strong>
        </p>

        <div className="mb-3 font-semibold">검인 결정문 업로드</div>

        {/* 🔥 파일 선택 UI 개선 */}
        <label
          className="
            w-full border border-gray-300 rounded p-4 
            flex flex-col items-center justify-center 
            text-gray-600 hover:bg-gray-50 cursor-pointer
          "
        >
          <span className="mb-2">
            {file ? (
              <span className="text-green-600 font-medium">
                선택됨: {file.name}
              </span>
            ) : (
              "파일을 선택하세요 (이미지 또는 PDF)"
            )}
          </span>

          <input
            type="file"
            className="hidden"
            accept="image/*,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>

        {/* 제출 버튼 */}
        <button
          onClick={handleSubmit}
          className="
            w-full mt-6 bg-blue-600 text-white py-3 rounded 
            hover:bg-blue-700 flex items-center justify-center gap-2
          "
        >
          ⟳ 제출하기
        </button>

        {/* 뒤로가기 */}
        <button
          onClick={() => navigate(-1)}
          className="
            w-full mt-3 bg-gray-200 py-3 rounded text-gray-700 
            hover:bg-gray-300 transition
          "
        >
          ← 돌아가기
        </button>
      </div>
    </div>
  );
}
