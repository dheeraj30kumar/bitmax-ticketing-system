
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { loginUser } from "../../features/auth/authService";
import {
  setCredentials,
  setLoading,
} from "../../features/auth/authSlice";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [submitting, setSubmitting] = useState(false);
  const [verificationRequired, setVerificationRequired] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "identifier") {
      setVerificationRequired(false);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");
    setVerificationRequired(false);
    setSubmitting(true);
    dispatch(setLoading(true));

    try {
      const response = await loginUser(formData);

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

  const handleVerifyEmail = () => {
    const identifier = formData.identifier.trim();

    if (!identifier.includes("@")) {
      setError(
        "Please enter your registered email address to verify your account."
      );
      return;
    }

    navigate("/verify-otp", {
      state: {
        email: identifier.toLowerCase(),
      },
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">
          BitMax
        </h1>

        <p className="mb-8 text-center text-sm text-slate-500">
          Sign in to your support account
        </p>

        {success && (
          <p
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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
