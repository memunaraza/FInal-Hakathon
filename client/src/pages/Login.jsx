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
    <div className="mx-auto max-w-sm">
      <div className="card">
        <img src="/brand/sahulat-logo.png" alt="Sahulat logo" className="mb-5 h-auto w-32" />
        <p className="eyebrow mb-1">Welcome back</p>
        <h1 className="mb-5 text-2xl font-semibold">
          Log <span className="font-serif font-normal italic text-sage-dark">in</span>
        </h1>
        <ErrorBox message={error} />
        <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-4">
          <Field label="Email" error={errors.email?.message}>
            <input className="input" type="email" autoComplete="email" {...register("email", { required: "Email is required" })} />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <input className="input" type="password" autoComplete="current-password" {...register("password", { required: "Password is required" })} />
          </Field>
          <button className="btn btn-dark w-full" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : "Log in"}</button>
        </form>
        <p className="mt-4 text-center text-xs text-ink/60">
          New here? <Link to="/signup" className="font-semibold text-sage-dark hover:underline">Create an account</Link>
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-dashed border-line p-4 text-center">
        <p className="eyebrow mb-2">Demo accounts (seeded data)</p>
        <div className="flex justify-center gap-2">
          {DEMO.map(([label, email]) => (
            <button
              key={label}
              type="button"
              className="btn btn-light !px-3 !py-1.5"
              onClick={() => {
                setValue("email", email);
                setValue("password", "Password123!");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-ink/40">Fills the form, then press Log in.</p>
      </div>
    </div>
  );
}
