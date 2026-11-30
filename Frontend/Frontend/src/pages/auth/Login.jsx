
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import API from "../../services/api";

import {
  setCredentials,
  setLoading,
} from "../../features/auth/authSlice";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [loginMethod, setLoginMethod] = useState("password");

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");

  const [submitting, setSubmitting] = useState(false);
  const [verificationRequired, setVerificationRequired] = useState(false);

  const isValidEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setVerificationRequired(false);
  };

  const completeLogin = (response) => {
    if (!response.success || !response.accessToken || !response.user) {
      throw new Error(response.message || "Login failed");
    }

    localStorage.setItem("accessToken", response.accessToken);

    dispatch(
      setCredentials({
        user: response.user,
      })
    );

    navigate("/dashboard", { replace: true });
  };

  // PASSWORD LOGIN
  const handlePasswordLogin = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const identifier = formData.identifier.trim();

    if (identifier.includes("@") && !isValidEmail(identifier.toLowerCase())) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSuccess("");
    setVerificationRequired(false);
    setSubmitting(true);
    dispatch(setLoading(true));

    try {
      const response = await API.post("/auth/login", {
        ...formData,
        identifier: identifier.includes("@")
          ? identifier.toLowerCase()
          : identifier,
      });

      completeLogin(response.data);
    } catch (err) {
      const status = err.response?.status;
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Unable to login. Please try again.";

      setError(errorMessage);

      if (
        status === 403 &&
        errorMessage.toLowerCase().includes("verify")
      ) {
        setVerificationRequired(true);
      }

      dispatch(setLoading(false));
    } finally {
      setSubmitting(false);
    }
  };

  // SEND LOGIN OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    if (normalizedEmail.length > 254 || !isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await API.post("/auth/send-login-otp", {
        email: normalizedEmail,
      });

      setEmail(normalizedEmail);
      setOtpSent(true);
      setOtp("");

      setSuccess(
        response.data.message || "Login OTP sent successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send OTP. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // VERIFY LOGIN OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setError("");
    setSuccess("");
    setSubmitting(true);
    dispatch(setLoading(true));

    try {
      const response = await API.post("/auth/verify-login-otp", {
        email: normalizedEmail,
        otp,
      });

      completeLogin(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "OTP verification failed. Please try again."
      );

      dispatch(setLoading(false));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmail = () => {
    const identifier = formData.identifier.trim().toLowerCase();

    if (!isValidEmail(identifier)) {
      setError(
        "Please enter your registered email address to verify your account."
      );
      return;
    }

    navigate("/verify-otp", {
      state: {
        email: identifier,
      },
    });
  };

  const changeLoginMethod = (method) => {
    setLoginMethod(method);
    setError("");
    setSuccess("");
    setVerificationRequired(false);
    setOtpSent(false);
    setOtp("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">
          BitMax
        </h1>

        <p className="mb-6 text-center text-sm text-slate-500">
          Sign in to your support account
        </p>

        {/* LOGIN METHOD TABS */}
        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => changeLoginMethod("password")}
            className={`rounded-md py-2 text-sm font-semibold transition ${
              loginMethod === "password"
                ? "bg-white text-blue-600 shadow"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Password Login
          </button>

          <button
            type="button"
            onClick={() => changeLoginMethod("otp")}
            className={`rounded-md py-2 text-sm font-semibold transition ${
              loginMethod === "otp"
                ? "bg-white text-blue-600 shadow"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Email OTP Login
          </button>
        </div>

        {success && (
          <p
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {success}
          </p>
        )}

        {/* PASSWORD LOGIN */}
        {loginMethod === "password" && (
          <form onSubmit={handlePasswordLogin} className="space-y-5">
            <div>
              <label
                htmlFor="identifier"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email Address or Phone Number
              </label>

              <input
                id="identifier"
                type="text"
                name="identifier"
                value={formData.identifier}
                onChange={handleChange}
                placeholder="Enter email or phone number"
                autoComplete="username"
                required
                disabled={submitting}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={submitting}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <div className="mt-2 flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                <p>{error}</p>

                {verificationRequired && (
                  <div className="mt-3 border-t border-red-200 pt-3">
                    <p className="mb-2 font-medium text-slate-700">
                      Your email address is not verified yet.
                    </p>

                    <button
                      type="button"
                      onClick={handleVerifyEmail}
                      className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Verify Email Now →
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        )}

        {/* EMAIL OTP LOGIN */}
        {loginMethod === "otp" && (
          <form
            onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="otpEmail"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Registered Email Address
              </label>

              <input
                id="otpEmail"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="Enter your registered email"
                autoComplete="email"
                maxLength={254}
                required
                disabled={submitting || otpSent}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>

            {otpSent && (
              <div>
                <label
                  htmlFor="loginOtp"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Enter 6-Digit OTP
                </label>

                <input
                  id="loginOtp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  placeholder="Enter your OTP"
                  autoComplete="one-time-code"
                  required
                  disabled={submitting}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Check your email. The OTP expires in 5 minutes.
                </p>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? otpSent
                  ? "Verifying OTP..."
                  : "Sending OTP..."
                : otpSent
                  ? "Verify OTP & Sign In"
                  : "Send Login OTP"}
            </button>

            {otpSent && (
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setError("");
                  setSuccess("");
                }}
                disabled={submitting}
                className="w-full text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Change Email / Request New OTP
              </button>
            )}
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
