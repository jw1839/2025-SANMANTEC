import { useNavigate } from "react-router-dom";
import WalletConnect from "../components/WalletConnect";

export default function ConnectWalletPage({
  onConnected,
}: {
  onConnected: (addr: string) => void;
}) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-6">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center space-y-6">

        {/* 아이콘 */}
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <img
              src="/wallet-icon.png"
              alt="wallet"
              className="w-8 h-8 opacity-80"
            />
          </div>

          <h2 className="text-xl font-semibold">지갑 연결</h2>
          <p className="text-gray-600 mt-2 leading-relaxed text-sm">
            Sanmantec 서비스를 이용하려면
            브라우저 지갑(Metamask / Kaia)을 연결해야 합니다.
          </p>
        </div>

        {/* 🔹 지갑 연결 컴포넌트 */}
        <WalletConnect
          mode="page"
          onConnected={(addr) => {
            // 1️⃣ 상위(App) 상태에 지갑 저장
            onConnected(addr);

            // 2️⃣ 새로고침 없이 대시보드 이동
            navigate("/dashboard");
          }}
        />
      </div>
    </div>
  );
}
