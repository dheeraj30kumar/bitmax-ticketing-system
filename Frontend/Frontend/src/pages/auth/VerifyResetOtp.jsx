
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../services/api";

function VerifyResetOtp() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("resetEmail");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email) {
      setError("Email not found. Please request a new OTP.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/auth/verify-reset-otp", {
        email,
        otp,
      });

      if (response.data.success && response.data.resetToken) {
        sessionStorage.setItem(
          "passwordResetToken",
          response.data.resetToken
        );

        setSuccess("OTP verified successfully!");

        navigate("/reset-password");
      } else {
        setError(response.data.message || "OTP verification failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">
          BitMax
        </h1>

        <h2 className="mb-2 text-center text-xl font-semibold text-slate-800">
          Verify OTP
        </h2>

        <p className="mb-8 text-center text-sm text-slate-500">
          Enter the 6-digit verification code sent to your registered email.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>

            <input
              type="email"
              value={email || ""}
              readOnly
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-500 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Enter OTP
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit OTP"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-center text-xl tracking-[8px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link
            to="/forgot-password"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Request a new OTP
          </Link>
        </p>
      </div>
    </div>
  );
}

export default VerifyResetOtp;
