import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function VerifyOtp() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState(params.get("email") || "");
  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/verify-otp", { email, otpCode });
      if (data.data?.user) setUser(data.data.user);
      toast.success("Email verified!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    }
  };

  const handleResend = async () => {
    try {
      const { data } = await api.post("/auth/resend-otp", { email });
      toast.success(data.message);
      if (data.data?.devOtp) {
        toast(`Dev OTP: ${data.data.devOtp}`, { icon: "🔑", duration: 8000 });
      }
      setCooldown(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8">
        <h1 className="text-2xl font-display font-bold text-slate-900">Verify your email</h1>
        <p className="mt-1 text-sm text-slate-500">Enter the 6-digit code sent to your email address.</p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-rose-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">6-Digit OTP</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="123456"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm tracking-widest font-semibold focus:outline-none focus:border-rose-600"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
          >
            Verify &amp; Continue
          </button>
        </form>

        <button
          type="button"
          disabled={cooldown > 0 || !email}
          onClick={handleResend}
          className="mt-4 w-full py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 disabled:opacity-50"
        >
          {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}
