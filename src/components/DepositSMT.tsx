import { useState } from "react";
import api from "../api/axios";
import { Coins } from "lucide-react";

export default function DepositSMT() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDeposit = async () => {
    try {
      if (!amount) return alert("금액을 입력하세요.");

      setLoading(true);
      const res = await api.post("/contract/submit", {
        functionName: "deposit",
        params: [amount],
      });

      alert("입금 성공: 트랜잭션 전송됨!");
      console.log(res.data);
    } catch (err) {
      console.error(err);
      alert("입금 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow mt-6">
      <h2 className="text-xl font-semibold flex gap-2 items-center mb-4">
        <Coins className="w-5 h-5" /> SMT 입금
      </h2>

      <input
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="입금할 금액"
        className="p-3 w-full border rounded mb-4"
      />

      <button
        onClick={handleDeposit}
        disabled={loading}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded"
      >
        {loading ? "처리 중..." : "입금하기"}
      </button>
    </div>
  );
}
