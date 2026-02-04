import { useState } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";

import Modal from "../components/Modal";
import SuccessModal from "../components/SuccessModal";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [emailChecked, setEmailChecked] = useState(false);

  const [verifyCode, setVerifyCode] = useState("");
  const [verifyDone, setVerifyDone] = useState(false);

  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  // 🔥 모달 상태
  const [modal, setModal] = useState({ open: false, message: "" });
  const [successModal, setSuccessModal] = useState({
    open: false,
    message: "",
  });

  const openModal = (msg: string) => setModal({ open: true, message: msg });

  const checkEmail = async () => {
    if (!email) return openModal("이메일을 입력하세요.");

    try {
      await api.post("/auth/check-email", { email });

      setEmailChecked(true);
      setSuccessModal({ open: true, message: "확인되었습니다!" });

      // 인증메일 전송
      await api.post("/auth/send-code", { email });
      setSuccessModal({
        open: true,
        message: "인증메일을 전송했습니다!",
      });

    } catch (err: any) {
      const msg = err.response?.data?.message || "";

      if (msg.includes("exists") || msg.includes("already")) {
        openModal("이미 가입된 이메일입니다.");
      } else {
        openModal("중복확인 실패");
      }
    }
  };

  const verifyEmailCode = async () => {
    try {
      await api.post("/auth/verify-code", {
        email,
        code: verifyCode,
      });

      setVerifyDone(true);
      setSuccessModal({ open: true, message: "이메일 인증 성공!" });
    } catch {
      openModal("인증번호가 올바르지 않습니다.");
    }
  };

  const handleRegister = async () => {
    if (!verifyDone) return openModal("이메일 인증을 완료하세요.");
    if (!password || !password2) return openModal("비밀번호를 입력하세요.");
    if (password !== password2)
      return openModal("비밀번호가 일치하지 않습니다.");

    try {
      await api.post("/auth/register", {
        email,
        password,
      });

      setSuccessModal({
        open: true,
        message: "회원가입 완료! 로그인하세요.",
      });

      setTimeout(() => navigate("/login"), 1200);

    } catch (err: any) {
      openModal(err.response?.data?.message || "회원가입 실패");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      {/* 🔥 모달 2종류 */}
      <Modal
        open={modal.open}
        message={modal.message}
        onClose={() => setModal({ open: false, message: "" })}
      />

      <SuccessModal
        open={successModal.open}
        message={successModal.message}
        onClose={() => setSuccessModal({ open: false, message: "" })}
      />

      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-6 text-center">회원가입</h1>

        {/* 이메일 + 중복확인 */}
        <div className="flex gap-2 mb-4">
          <input
            type="email"
            placeholder="이메일"
            className="flex-1 border p-3 rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={emailChecked}
          />

          {!emailChecked && (
            <button
              onClick={checkEmail}
              className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              중복확인
            </button>
          )}
        </div>

        {/* 인증번호 입력칸 */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="인증번호 입력"
            className="flex-1 border p-3 rounded"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            disabled={!emailChecked}
          />

          <button
            onClick={verifyEmailCode}
            disabled={!emailChecked}
            className={`px-3 py-2 rounded text-white 
              ${
                emailChecked
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gray-400"
              }`}
          >
            확인
          </button>
        </div>

        {verifyDone && (
          <p className="text-green-600 mb-4">✔ 이메일 인증 완료</p>
        )}

        {/* 비밀번호 */}
        <input
          type="password"
          placeholder="비밀번호"
          className="w-full border p-3 rounded mb-3"
          disabled={!verifyDone}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="비밀번호 확인"
          className="w-full border p-3 rounded mb-6"
          disabled={!verifyDone}
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
        />

        <button
          onClick={handleRegister}
          disabled={!verifyDone}
          className={`w-full py-3 text-white rounded 
            ${
              verifyDone
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400"
            }`}
        >
          회원가입 완료
        </button>

        <div className="text-center text-sm text-gray-600 mt-4">
          이미 계정이 있나요?{" "}
          <Link to="/login" className="text-blue-600 underline">
            로그인
          </Link>
        </div>
      </div>
    </div>
  );
}
