import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ArrowUpRight, Shield } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";
import { loginSchema } from "../../validations/schemas";
import { ROLE_HOME_PATH } from "../../utils/constants";
import BrandMark from "../../components/common/BrandMark";
import { ErrorBanner } from "../../components/common/Feedback";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values) => {
    setApiError("");
    try {
      const user = await login(values.email, values.password);
      const fromPath = location.state?.from?.pathname;
      const target =
        fromPath && fromPath !== "/login"
          ? fromPath
          : ROLE_HOME_PATH[user.role] || "/";
      navigate(target, { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    }
  };

  const fillDemo = (email) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", "Password123!", { shouldValidate: true });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#171917] text-[#F4F3EB] p-12 flex-col justify-between border-r border-[#30352F]">
        <BrandMark to="/" theme="dark" showTagline size="lg" />

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 border border-[#D5FF36] px-3 py-1 text-[11px] font-mono uppercase tracking-[0.16em] text-[#D5FF36]">
            Electric Citrus Access
          </div>
          <h1 className="font-display text-4xl xl:text-5xl font-bold uppercase leading-[0.98]">
            Welcome Back to <span className="text-[#D5FF36]">Sahulat.</span>
          </h1>
          <p className="text-sm text-[#9A9E96] max-w-md leading-relaxed">
            Sign in to manage bookings, dispatch verified home &amp; health jobs, track live Socket.IO updates, or access your admin command center.
          </p>
        </div>

        <div className="border-t border-[#30352F] pt-6 text-xs text-[#9A9E96] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#D5FF36]" />
          JWT access token + httpOnly refresh cookie session security
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
            <div>
              <span className="section-kicker">Account Access</span>
              <h2 className="font-display text-3xl font-bold uppercase mt-1">
                Sign In
              </h2>
            </div>

            <ErrorBanner message={apiError} />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label className="citrus-label" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="citrus-input"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#D94C4C]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="citrus-label" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="citrus-input pr-11"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9E96] hover:text-[#171917]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-[#D94C4C]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-lime w-full justify-center py-3"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-[#DADDD3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#30352F]">
              <span>New to Sahulat?</span>
              <div className="flex items-center gap-3 font-semibold">
                <Link to="/signup" className="text-[#171917] underline hover:no-underline">
                  Customer Sign Up
                </Link>
                <Link
                  to="/signup?role=provider"
                  className="text-[#171917] underline hover:no-underline"
                >
                  Apply as Provider
                </Link>
              </div>
            </div>
          </div>

          {import.meta.env.DEV && (
            <div className="border border-[#DADDD3] bg-white p-4 space-y-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#30352F]">
                Dev Quick Fill (Seeded Accounts)
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Customer 1", email: "customer1@sahulat.test" },
                  { label: "Customer 2 (Low Bal)", email: "customer2@sahulat.test" },
                  { label: "Provider 1 (Verified)", email: "provider1@sahulat.test" },
                  { label: "Provider 3 (Pending)", email: "provider3@sahulat.test" },
                  { label: "Admin", email: "admin@sahulat.test" },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc.email)}
                    className="border border-[#DADDD3] bg-[#F4F3EB] hover:border-[#171917] hover:bg-[#D5FF36] px-2.5 py-1 text-[11px] font-medium transition"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
