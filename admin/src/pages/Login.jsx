import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuthStore } from "../store/authStore";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function Login() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("admin@roadhelp.uz");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const sendOtp = async () => {
    if (!isValidEmail(email)) {
      toast.error("To'g'ri email manzil kiriting");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/send-otp", { email: email.toLowerCase().trim() });
      toast.success("Kod yuborildi (dev: 123456)");
      setStep("otp");
    } catch (e) {
      toast.error(e.response?.data?.error || "Xato");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (code.length < 6) {
      toast.error("6 xonali kodni kiriting");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/verify-otp", {
        email: email.toLowerCase().trim(),
        code,
      });
      if (data.data.user.role !== "ADMIN") {
        toast.error("Faqat admin kira oladi");
        return;
      }
      setAuth(data.data);
      navigate("/");
    } catch (e) {
      toast.error(e.response?.data?.error || "Kod noto'g'ri");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e, action) => {
    if (e.key === "Enter") action();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🚗</div>
          <h1 className="text-xl font-bold text-slate-800">RoadHelp Admin</h1>
          <p className="text-sm text-slate-500">Boshqaruv paneliga kirish</p>
        </div>

        {step === "email" ? (
          <>
            <label className="block text-sm text-slate-600 mb-1">
              Email manzil
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, sendOtp)}
              placeholder="admin@roadhelp.uz"
              autoComplete="email"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primaryDark disabled:opacity-60"
            >
              {loading ? "Yuborilmoqda..." : "Kod yuborish"}
            </button>
            <p className="text-center text-xs text-slate-400 mt-3">
              📧 Gmail orqali tasdiqlash kodi yuboriladi
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-3 text-center">
              <span className="font-semibold text-slate-700">{email}</span>
              {"\n"}manziliga yuborilgan kodni kiriting
            </p>
            <label className="block text-sm text-slate-600 mb-1">
              Tasdiqlash kodi
            </label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onKeyDown={(e) => handleKeyDown(e, verifyOtp)}
              placeholder="123456"
              maxLength={6}
              inputMode="numeric"
              autoFocus
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 mb-4 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={verifyOtp}
              disabled={loading || code.length < 6}
              className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primaryDark disabled:opacity-60"
            >
              {loading ? "Tekshirilmoqda..." : "Kirish"}
            </button>
            <button
              onClick={() => { setStep("email"); setCode(""); }}
              className="w-full text-slate-500 text-sm mt-3 hover:text-slate-700"
            >
              ← Emailni o'zgartirish
            </button>
          </>
        )}
      </div>
    </div>
  );
}
