import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  ArrowUpRight,
  User,
  Wrench,
  ShieldAlert,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { providersAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import {
  customerSignupSchema,
  providerSignupSchema,
  adminSignupSchema,
} from "../../validations/schemas";
import { CATEGORIES, ROLE_HOME_PATH } from "../../utils/constants";
import BrandMark from "../../components/common/BrandMark";
import { ErrorBanner } from "../../components/common/Feedback";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialRole = ["customer", "provider", "admin"].includes(
    searchParams.get("role")
  )
    ? searchParams.get("role")
    : "customer";

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [files, setFiles] = useState([]);
  const [providerStepDone, setProviderStepDone] = useState(false);

  useEffect(() => {
    const paramRole = searchParams.get("role");
    if (["customer", "provider", "admin"].includes(paramRole)) {
      setRole(paramRole);
    }
  }, [searchParams]);

  const activeSchema =
    role === "provider"
      ? providerSignupSchema
      : role === "admin"
      ? adminSignupSchema
      : customerSignupSchema;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(activeSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      inviteCode: "",
      categories: ["home"],
      areas: "gulshan, dha",
      experienceYears: 2,
      bio: "",
    },
  });

  const selectedCategories = watch("categories") || [];

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setApiError("");
    setSearchParams({ role: nextRole });
    reset({
      name: "",
      email: "",
      phone: "",
      password: "",
      inviteCode: "",
      categories: ["home"],
      areas: "gulshan, dha",
      experienceYears: 2,
      bio: "",
    });
  };

  const toggleCategory = (catId) => {
    const current = selectedCategories;
    const next = current.includes(catId)
      ? current.filter((c) => c !== catId)
      : [...current, catId];
    setValue("categories", next, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    setApiError("");
    try {
      if (role === "provider" && files.length === 0) {
        setApiError(
          "Please attach at least one CNIC or certificate file (JPG, PNG, or PDF) to submit your provider application."
        );
        return;
      }

      const createdUser = await signup({
        name: values.name,
        email: values.email,
        password: values.password,
        role,
        inviteCode: values.inviteCode,
      });

      if (role === "provider") {
        const fd = new FormData();
        fd.append("categories", values.categories.join(","));
        fd.append("areas", values.areas);
        fd.append("experienceYears", String(values.experienceYears ?? 0));
        fd.append("bio", values.bio || "");
        files.forEach((f) => fd.append("documents", f));

        await providersAPI.apply(fd);
        setProviderStepDone(true);
        setTimeout(() => {
          navigate("/provider", { replace: true });
        }, 1200);
        return;
      }

      navigate(ROLE_HOME_PATH[createdUser.role] || "/", { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#171917] text-[#F4F3EB] p-12 flex-col justify-between border-r border-[#30352F]">
        <BrandMark to="/" theme="dark" showTagline size="lg" />

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 border border-[#D5FF36] px-3 py-1 text-[11px] font-mono uppercase tracking-[0.16em] text-[#D5FF36]">
            Join Sahulat Network
          </div>
          <h1 className="font-display text-4xl xl:text-5xl font-bold uppercase leading-[0.98]">
            {role === "provider"
              ? "Become a Verified Specialist."
              : role === "admin"
              ? "Invite-Only Command Access."
              : "Everyday Help Starts Here."}
          </h1>
          <p className="text-sm text-[#9A9E96] max-w-md leading-relaxed">
            {role === "provider"
              ? "Create your provider account and upload your CNIC or trade certification for Sahulat admin verification."
              : role === "admin"
              ? "Administrative accounts require a valid server invite code configured on the Sahulat backend."
              : "Book verified home, healthcare, utility errand, and tutoring professionals across Pakistan with fixed PKR rates."}
          </p>
        </div>

        <div className="space-y-2 border-t border-[#30352F] pt-6 text-xs text-[#9A9E96]">
          <p>01 · Instant account creation with role-based isolation</p>
          <p>02 · Private encrypted Cloudinary verification vault for providers</p>
        </div>
      </div>

      {/* Right Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-xl citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
          <div>
            <span className="section-kicker">Registration</span>
            <h2 className="font-display text-3xl font-bold uppercase mt-1">
              Create Account
            </h2>
          </div>

          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-2 border border-[#171917] bg-[#F4F3EB] p-1">
            {[
              { id: "customer", label: "Customer", icon: User },
              { id: "provider", label: "Provider", icon: Wrench },
              { id: "admin", label: "Admin", icon: ShieldAlert },
            ].map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchRole(item.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-display font-bold uppercase tracking-wider transition ${
                    active
                      ? "bg-[#D5FF36] text-[#171917] border border-[#171917]"
                      : "text-[#30352F] hover:text-[#171917]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {providerStepDone ? (
            <div className="border border-[#3A9D66] bg-[#3A9D66]/10 p-6 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#3A9D66] mx-auto" />
              <h3 className="font-display text-xl font-bold uppercase">
                Application Submitted!
              </h3>
              <p className="text-sm text-[#30352F]">
                Your provider account and verification documents have been submitted. Redirecting to your provider workspace...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <ErrorBanner message={apiError} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="citrus-label">Full Name</label>
                  <input
                    type="text"
                    placeholder="Ayesha Khan"
                    className="citrus-input"
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#D94C4C]">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="citrus-label">Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="citrus-input"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#D94C4C]">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {role === "customer" && (
                  <div>
                    <label className="citrus-label">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      placeholder="+92 300 1234567"
                      className="citrus-input"
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#D94C4C]">{errors.phone.message}</p>
                    )}
                  </div>
                )}

                <div className={role === "customer" ? "" : "sm:col-span-2"}>
                  <label className="citrus-label">Password (Min 8 chars)</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      className="citrus-input pr-11"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9E96] hover:text-[#171917]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs text-[#D94C4C]">{errors.password.message}</p>
                  )}
                </div>
              </div>

              {/* Admin Invite Code */}
              {role === "admin" && (
                <div className="bg-[#171917] text-[#F4F3EB] p-4 border border-[#171917] space-y-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D5FF36]">
                    Backend Admin Invite Code
                  </label>
                  <input
                    type="password"
                    placeholder="Enter server ADMIN_INVITE_CODE"
                    className="citrus-input text-[#171917]"
                    {...register("inviteCode")}
                  />
                  {errors.inviteCode && (
                    <p className="text-xs text-[#D94C4C]">{errors.inviteCode.message}</p>
                  )}
                </div>
              )}

              {/* Provider Application Details */}
              {role === "provider" && (
                <div className="border-t border-[#DADDD3] pt-4 space-y-4">
                  <div>
                    <label className="citrus-label">Service Categories</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CATEGORIES.map((c) => {
                        const checked = selectedCategories.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleCategory(c.id)}
                            className={`border px-3 py-2 text-xs font-display font-bold uppercase tracking-wider transition ${
                              checked
                                ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                                : "bg-white text-[#30352F] border-[#DADDD3]"
                            }`}
                          >
                            {c.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                    {errors.categories && (
                      <p className="mt-1 text-xs text-[#D94C4C]">
                        {errors.categories.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="citrus-label">
                        Service Areas (comma-separated)
                      </label>
                      <input
                        type="text"
                        placeholder="gulshan, dha, clifton"
                        className="citrus-input"
                        {...register("areas")}
                      />
                      {errors.areas && (
                        <p className="mt-1 text-xs text-[#D94C4C]">{errors.areas.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="citrus-label">Experience (Years)</label>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        className="citrus-input"
                        {...register("experienceYears")}
                      />
                      {errors.experienceYears && (
                        <p className="mt-1 text-xs text-[#D94C4C]">
                          {errors.experienceYears.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="citrus-label">Professional Bio</label>
                    <textarea
                      rows={2}
                      placeholder="Briefly describe your expertise, certifications, and tools..."
                      className="citrus-input"
                      {...register("bio")}
                    />
                  </div>

                  <div>
                    <label className="citrus-label">
                      Verification Documents (CNIC / Certificates — JPG, PNG, PDF, max 5 files)
                    </label>
                    <label className="flex flex-col items-center justify-center border border-dashed border-[#171917] bg-[#F4F3EB]/60 p-4 cursor-pointer hover:bg-[#D5FF36]/20 transition">
                      <Upload className="w-5 h-5 text-[#171917] mb-1" />
                      <span className="text-xs font-semibold text-[#171917]">
                        {files.length > 0
                          ? `${files.length} file(s) selected: ${files.map((f) => f.name).join(", ")}`
                          : "Click to select JPG, PNG, or PDF documents"}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                      />
                    </label>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-lime w-full justify-center py-3"
              >
                {isSubmitting
                  ? "Creating Account..."
                  : role === "provider"
                  ? "Create Provider & Submit Application"
                  : role === "admin"
                  ? "Register Admin Account"
                  : "Create Customer Account"}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <p className="pt-3 border-t border-[#DADDD3] text-center text-xs text-[#30352F]">
            Already registered?{" "}
            <Link to="/login" className="font-bold text-[#171917] underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
