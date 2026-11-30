
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { verifyOtp, resendOtp } from "../../features/auth/authService";

function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || otp.length !== 6) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await verifyOtp({
        email: email.trim().toLowerCase(),
        otp,
      });

      const successMessage =
        response.message || "Account verified successfully.";

      navigate("/login", {
        replace: true,
        state: { message: successMessage },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resending || !email.trim()) return;

    setResending(true);
    setError("");
    setMessage("");
    setOtp("");

    try {
      const response = await resendOtp({
        email: email.trim().toLowerCase(),
      });

      setMessage(response.message || "A new OTP has been sent to your email.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to resend OTP. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">
          Verify Your Email
        </h1>

        <p className="mb-8 text-center text-sm text-slate-500">
          Enter the OTP sent to your registered email address.
        </p>

        {message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              autoComplete="email"
              required
              disabled={loading || resending}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="otp"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Enter OTP
            </label>

            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading || resending || otp.length !== 6 || !email.trim()}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <p className="text-sm text-slate-600">
            Didn't receive the OTP?
          </p>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resending || loading || !email.trim()}
            className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resending ? "Sending OTP..." : "Resend OTP"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already verified?{" "}
          <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default VerifyOtp;
