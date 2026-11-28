
import { useEffect, useState } from "react";
import {
  UserCircle,
  Save,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  UserRound,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,
  Settings as SettingsIcon,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import { updateMyProfile } from "../../features/auth/authService";
import { useDispatch, useSelector } from "react-redux";
import { setCredentials } from "../../features/auth/authSlice";

function Settings() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (name.trim().length < 2 || name.trim().length > 100) {
      setError("Name must be between 2 and 100 characters.");
      setSuccess("");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await updateMyProfile({
        name: name.trim(),
      });

      if (response.success && response.data) {
        dispatch(
          setCredentials({
            user: response.data,
          })
        );

        setSuccess("Profile updated successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "User";

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl space-y-6 pb-8">

        {/* PAGE HEADER */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <SettingsIcon size={19} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                Settings
              </h1>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Manage your account information and personal preferences.
            </p>
          </div>
        </div>

        {/* PROFILE OVERVIEW */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-2 bg-blue-600" />

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-4 ring-blue-50/60">
                <UserCircle size={39} strokeWidth={1.6} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold text-slate-800">
                  {user?.name || "User"}
                </h2>

                <p className="mt-1 truncate text-sm text-slate-500">
                  {user?.email || "No email available"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold capitalize text-blue-700">
                    <ShieldCheck size={13} />
                    {roleLabel}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      user?.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        user?.isActive ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    {user?.isActive ? "Active Account" : "Inactive Account"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <Calendar size={17} />
              </div>

              <div>
                <p className="text-xs text-slate-400">Member since</p>
                <p className="text-sm font-semibold text-slate-700">
                  {formattedDate}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* PROFILE FORM */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <UserRound size={19} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    Personal Information
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Update your personal profile details.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">

              {/* ERROR */}
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* SUCCESS */}
              {success && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                  <p>{success}</p>
                </div>
              )}

              {/* FULL NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <UserCircle
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    minLength={2}
                    maxLength={100}
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none"
                  />
                </div>

                <p className="mt-1.5 text-xs text-slate-400">
                  Your registered email address cannot be changed here.
                </p>
              </div>

              {/* PHONE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={user?.phone || "Not provided"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none"
                  />
                </div>
              </div>

              {/* SAVE BUTTON */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-400">
                  Only your name can currently be edited.
                </p>

                <button
                  type="submit"
                  disabled={loading || !name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* ACCOUNT DETAILS */}
          <div className="space-y-5">

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Account Details
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your account information.
                </p>
              </div>

              <div className="space-y-4 p-5">

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <ShieldCheck size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Account Role</p>
                    <p className="mt-1 text-sm font-semibold capitalize text-slate-700">
                      {user?.role || "Not available"}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Calendar size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Account Created</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Registered Email</p>
                    <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                      {user?.email || "Not available"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* SECURITY INFORMATION */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                  <LockKeyhole size={18} />
                </div>

                <h3 className="text-sm font-bold text-slate-800">
                  Account Security
                </h3>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-600">
                Your account access is protected through authentication and
                role-based permissions.
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-blue-700">
                <ShieldCheck size={15} />
                Secure Account Access
              </div>
            </div>

          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Settings;
