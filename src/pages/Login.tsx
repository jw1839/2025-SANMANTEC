import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Eye, EyeOff } from "lucide-react";
import SuccessModal from "../components/SuccessModal";

// ✅ [추가] 시연용 관리자 계정 (원하는 값으로 변경 가능)
const ADMIN_EMAIL = "admin@sanmantec.com";
const ADMIN_PASSWORD = "admin1234!";

export default function Login({
  onSuccess,
}: {
  onSuccess: (user: any) => void;
}) {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [successModal, setSuccessModal] = useState({
    open: false,
    message: "",
  });

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async () => {
    setEmailError("");
    setPasswordError("");
    setFormError("");

    if (!isValidEmail(form.email)) {
      setEmailError("이메일 형식으로 입력해주세요.");
      return;
    }

    if (!form.password) {
      setPasswordError("비밀번호를 입력해주세요.");
      return;
    }

    // ✅ [추가] 관리자 더미 로그인: 백엔드 호출 없이 바로 관리자 진입
    if (form.email === ADMIN_EMAIL) {
      if (form.password !== ADMIN_PASSWORD) {
        setFormError("관리자 이메일 또는 비밀번호 오류");
        setEmailError(" ");
        setPasswordError(" ");
        return;
      }

      // 관리자 로그인 성공 처리
      localStorage.setItem("isAdmin", "true");
      localStorage.setItem("token", "admin-demo-token"); // 더미 토큰(시연용)
      onSuccess({ email: ADMIN_EMAIL, role: "admin" });

      setSuccessModal({
        open: true,
        message: "관리자로 로그인했습니다!",
      });

      setTimeout(() => {
        navigate("/admin");
      }, 800);

      return; // 🔥 중요: 아래 백엔드 로그인 로직 실행 방지
    }

    // ✅ 일반 유저 로그인: 기존 백엔드 로그인 유지
    try {
      setLoading(true);

      const res = await api.post("/auth/login", form);
      const token = res.data.token;

      localStorage.setItem("token", token);
      localStorage.removeItem("isAdmin"); // 일반 유저면 관리자 플래그 제거
      onSuccess(res.data.user);

      setSuccessModal({
        open: true,
        message: "로그인에 성공했습니다!",
      });

      setTimeout(() => {
        navigate("/home");
      }, 1500);
    } catch (err: any) {
      const msg = err.response?.data?.message || "";

      if (msg.includes("이메일") || msg.includes("비밀번호")) {
        setFormError("이메일 또는 비밀번호 오류");
        setEmailError(" ");
        setPasswordError(" ");
        return;
      }

      setFormError("로그인 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 relative">
      {loading && <div className="google-loading-bar" />}

      <SuccessModal
        open={successModal.open}
        message={successModal.message}
        onClose={() => setSuccessModal({ open: false, message: "" })}
      />

      <div className="w-[90%] max-w-3xl bg-slate-50 rounded-2xl shadow-md py-12 px-10">
        <h1 className="text-3xl font-bold text-center mb-10">로그인</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
          className="max-w-md mx-auto"
        >
          <input
            type="text"
            placeholder="이메일"
            className={`w-full border p-3 rounded mb-1 ${
              emailError ? "border-red-500" : "border-gray-300"
            }`}
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setEmailError("");
              setFormError("");
            }}
          />

          {emailError && (
            <p className="text-red-500 text-sm mb-3">{emailError}</p>
          )}

          <div className="relative mb-1">
            <input
              type={showPass ? "text" : "password"}
              placeholder="비밀번호"
              className={`w-full border p-3 rounded ${
                passwordError ? "border-red-500" : "border-gray-300"
              }`}
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setPasswordError("");
                setFormError("");
              }}
              autoComplete="off"
            />

            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-3 text-gray-500"
            >
              {showPass ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {formError && (
            <p className="text-red-500 text-sm mb-4 text-left">{formError}</p>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 mb-4"
            disabled={loading}
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>

          <div className="text-center text-sm text-gray-600 mt-2">
            계정이 없나요?{" "}
            <Link to="/register" className="text-blue-600 underline">
              회원가입
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
