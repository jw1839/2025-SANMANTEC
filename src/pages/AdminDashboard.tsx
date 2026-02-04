import { useState, useEffect } from "react";
import SuccessModal from "../components/SuccessModal";

export default function AdminDashboard() {
  // 1. 금고 생성 요청 (초기 데이터 있음)
  const [pendingVaults, setPendingVaults] = useState([
    {
      id: 15,
      ownerEmail: "cayzep1020@naver.com",
      heirEmail: "gildong@gmail.com",
    },
  ]);

  // 2. Unlock 서류 검토 (처음에는 비어 있음)
  const [unlockRequests, setUnlockRequests] = useState<any[]>([]);

  // 모달 상태 관리
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  // 🔴 모달이 열리면 10초 후 자동으로 닫히는 로직 추가
  useEffect(() => {
    if (modalOpen) {
      const timer = setTimeout(() => {
        setModalOpen(false);
      }, 10000); // 10000ms = 10초

      return () => clearTimeout(timer); // 모달이 바뀌면 타이머 초기화
    }
  }, [modalOpen]);

  // 버튼 클릭 시 로직
  const handleApprove = (id: number, type: "vault" | "unlock") => {
    if (type === "vault") {
      setModalMessage(`ID : ${id} 금고 생성을 승인했습니다.`);
      setModalOpen(true);

      setPendingVaults(pendingVaults.filter((v) => v.id !== id));

      // 20초 후 Unlock 섹션에 데이터 생성
      setTimeout(() => {
        setUnlockRequests([
          {
            id: 1,
            vaultId: 15,
            heirEmail: "gildong@gmail.com",
            docUrl: "/document_sample.png",
          },
        ]);
      }, 20000);
    } else {
      const targetVaultId =
        unlockRequests.find((u) => u.id === id)?.vaultId ?? id;

      setModalMessage(`${targetVaultId}번 서류 최종 승인이 완료되었습니다.`);
      setModalOpen(true);
      setUnlockRequests(unlockRequests.filter((u) => u.id !== id));
    }
  };

  const handleReject = (id: number, type: "vault" | "unlock") => {
    setModalMessage(`${id}번 요청이 거절되었습니다.`);
    setModalOpen(true);
    if (type === "vault") {
      setPendingVaults(pendingVaults.filter((v) => v.id !== id));
    } else {
      setUnlockRequests(unlockRequests.filter((u) => u.id !== id));
    }
  };

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <SuccessModal
        open={modalOpen}
        message={modalMessage}
        onClose={() => setModalOpen(false)}
      />

      <h1 className="text-2xl font-bold border-b pb-4 text-gray-800">
        관리자 페이지
      </h1>

      <section>
        <h2 className="text-xl font-semibold mb-4 text-blue-600">
          금고 생성 요청 목록
        </h2>
        <div className="space-y-4">
          {pendingVaults.length === 0 ? (
            <p className="text-gray-400 text-sm italic">
              대기 중인 요청이 없습니다.
            </p>
          ) : (
            pendingVaults.map((v) => (
              <div
                key={v.id}
                className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 p-5 border rounded-lg bg-white shadow-sm hover:border-blue-200 transition-colors"
              >
                <div className="text-lg font-bold text-gray-800 min-w-[100px]">
                  ID : {v.id}
                </div>

                <div className="flex flex-col space-y-1 flex-grow md:px-8 md:border-l md:border-r border-gray-100 md:mx-4">
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-20 font-medium">
                      피상속인 :
                    </span>
                    <span className="text-gray-800 font-semibold">
                      {v.ownerEmail}
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-20 font-medium">
                      상속인 :
                    </span>
                    <span className="text-gray-800 font-semibold">
                      {v.heirEmail}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 justify-end flex-shrink-0 w-full md:w-auto">
                  <button
                    onClick={() => handleReject(v.id, "vault")}
                    className="px-4 py-2 bg-white border border-red-500 text-red-500 rounded-md hover:bg-red-50 text-sm font-bold transition-colors"
                  >
                    승인 거절
                  </button>
                  <button
                    onClick={() => handleApprove(v.id, "vault")}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-bold transition-colors"
                  >
                    승인
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 text-red-600">
          Unlock 서류 검토 (2단계 → 3단계)
        </h2>
        <div className="space-y-4">
          {unlockRequests.length === 0 ? (
            <p className="text-gray-400 text-sm italic">
              검토할 서류가 없습니다.
            </p>
          ) : (
            unlockRequests.map((u) => (
              <div
                key={u.id}
                className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 p-5 border rounded-lg bg-white shadow-sm hover:border-red-200 transition-colors"
              >
                <div className="text-lg font-bold text-gray-800 min-w-[100px]">
                  ID : {u.vaultId}
                </div>

                <div className="flex flex-col space-y-1 flex-grow md:px-8 md:border-l md:border-r border-gray-100 md:mx-4">
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-20 font-medium">
                      상속인 :
                    </span>
                    <span className="text-gray-800 font-semibold">
                      {u.heirEmail}
                    </span>
                  </div>
                  <a
                    href={u.docUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-500 underline mt-1 font-bold"
                  >
                    제출된 법원 결정문/사망진단서 보기
                  </a>
                </div>

                <div className="flex gap-2 justify-end flex-shrink-0 w-full md:w-auto">
                  <button
                    onClick={() => handleReject(u.id, "unlock")}
                    className="px-4 py-2 bg-white border border-gray-400 text-gray-500 rounded-md hover:bg-gray-50 text-sm font-bold transition-colors"
                  >
                    승인 거절
                  </button>
                  <button
                    onClick={() => handleApprove(u.id, "unlock")}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-bold transition-colors"
                  >
                    승인
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
