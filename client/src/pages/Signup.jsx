import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import { homeFor } from "../lib/constants";
import { useToast } from "../context/ToastContext";
import { ErrorBox, Field } from "../components/ui";

const ROLES = [
  ["customer", "Customer", "Book services"],
  ["provider", "Provider", "Offer services"],
  ["admin", "Admin", "Needs invite code"],
];

export default function Signup() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: "customer" } });
  const [error, setError] = useState("");
  const role = watch("role");

  const onSubmit = async (values) => {
    setError("");
    const payload = { name: values.name, email: values.email, password: values.password, role: values.role };
    if (values.role === "admin") payload.inviteCode = values.inviteCode;
    try {
      const user = await signup(payload);
      toast.success("Your Sahulat account is ready");
      const requestedPath = location.state?.from;
      navigate(user.role === "customer" && typeof requestedPath === "string" ? requestedPath : homeFor(user.role), { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <img src="/brand/sahulat-logo.png" alt="Sahulat logo" className="mb-5 h-auto w-32" />
        <p className="eyebrow mb-1">Join Sahulat</p>
        <h1 className="mb-5 text-2xl font-semibold">
          Create your <span className="font-serif font-normal italic text-sage-dark">account</span>
        </h1>
        <ErrorBox message={error} />
        <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-4">
          <div>
            <span className="label">I am a</span>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map(([value, label, hint]) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-xl border p-3 text-center transition ${role === value ? "border-sage bg-sage-light" : "border-line bg-white/70 hover:bg-white"}`}
                >
                  <input type="radio" value={value} className="sr-only" {...register("role")} />
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-[10px] text-ink/50">{hint}</span>
                </label>
              ))}
            </div>
          </div>

          <Field label="Full name" error={errors.name?.message}>
            <input className="input" {...register("name", { required: "Name is required", minLength: { value: 2, message: "At least 2 characters" } })} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input className="input" type="email" autoComplete="email" {...register("email", { required: "Email is required" })} />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <input className="input" type="password" autoComplete="new-password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "At least 8 characters" } })} />
          </Field>
          {role === "admin" && (
            <Field label="Admin invite code" error={errors.inviteCode?.message}>
              <input className="input" {...register("inviteCode", { required: "Invite code is required for admins" })} />
            </Field>
          )}

          <button className="btn btn-dark w-full" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : "Create account"}</button>
        </form>
        <p className="mt-4 text-center text-xs text-ink/60">
          Already registered? <Link to="/login" className="font-semibold text-sage-dark hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
