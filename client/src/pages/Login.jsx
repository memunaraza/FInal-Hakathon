import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import { homeFor } from "../lib/constants";
import { useToast } from "../context/ToastContext";
import { ErrorBox, Field } from "../components/ui";

const DEMO = [
  ["Customer", "customer1@sahulat.test"],
  ["Provider", "provider1@sahulat.test"],
  ["Admin", "admin@sahulat.test"],
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();
  const [error, setError] = useState("");

  const onSubmit = async ({ email, password }) => {
    setError("");
    try {
      const user = await login(email, password);
      toast.success("Welcome back");
      const from = location.state?.from;
      const target = typeof from === "string"
        ? from
        : from?.pathname
          ? `${from.pathname}${from.search || ""}${from.hash || ""}`
          : null;
      navigate(target || homeFor(user.role), { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[26px] border border-line bg-card shadow-2xl lg:grid-cols-[0.88fr_1.12fr]">
      <aside className="auth-aside relative hidden min-h-[620px] flex-col justify-end p-10 lg:flex">
        <div className="relative max-w-sm text-white">
          <p className="eyebrow text-[#A3F044]">SAHULAT · EVERYDAY, MADE EASIER</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight">A little more ease in your everyday.</h2>
          <p className="mt-4 text-sm leading-7 text-white/75">Trusted local services, clear booking updates and the details you need — together in one place.</p>
        </div>
      </aside>
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:px-14">
        <div className="mx-auto w-full max-w-sm">
          <img src="/brand/sahulat-logo.png" alt="Sahulat logo" className="mb-8 h-auto w-32" />
          <p className="eyebrow mb-2">Welcome back</p>
          <h1 className="mb-2 text-3xl font-semibold">
            Log <span className="font-serif font-normal italic text-sage-dark">in</span>
          </h1>
          <p className="mb-6 text-sm leading-6 text-ink/55">Pick up where you left off. Your services and bookings are right here.</p>
          <ErrorBox message={error} />
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <Field label="Email" error={errors.email?.message}>
              <input className="input" type="email" autoComplete="email" {...register("email", { required: "Email is required" })} />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <input className="input" type="password" autoComplete="current-password" {...register("password", { required: "Password is required" })} />
            </Field>
            <button className="btn btn-dark mt-2 min-h-12 w-full" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : "Log in"}</button>
          </form>
          <p className="mt-5 text-center text-xs text-ink/60">
            New here? <Link to="/signup" className="font-bold text-sage-dark hover:underline">Create an account</Link>
          </p>

          <div className="mt-8 border-t border-line pt-5">
            <p className="eyebrow mb-3 text-center">Demo accounts · seeded data</p>
            <div className="flex flex-wrap justify-center gap-2">
              {DEMO.map(([label, email]) => (
                <button
                  key={label}
                  type="button"
                  className="btn btn-light !px-3 !py-2"
                  onClick={() => {
                    setValue("email", email);
                    setValue("password", "Password123!");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-[11px] text-ink/40">Choose an account to fill the form, then log in.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
