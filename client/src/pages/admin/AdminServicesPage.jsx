import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Edit3, Power, CheckCircle2 } from "lucide-react";
import { servicesAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { serviceFormSchema } from "../../validations/schemas";
import { CATEGORIES } from "../../utils/constants";
import { formatPKR } from "../../utils/formatters";
import { ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [editing, setEditing] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: "",
      category: "home",
      description: "",
      basePrice: 1500,
      active: true,
    },
  });

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await servicesAPI.list({ limit: 50, sort: "category" });
      setServices(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const startEdit = (srv) => {
    setEditing(srv);
    setSuccessMsg("");
    reset({
      name: srv.name,
      category: srv.category,
      description: srv.description || "",
      basePrice: srv.basePrice,
      active: srv.active,
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    reset({
      name: "",
      category: "home",
      description: "",
      basePrice: 1500,
      active: true,
    });
  };

  const onSubmit = async (values) => {
    setError("");
    setSuccessMsg("");
    try {
      const payload = {
        name: values.name,
        category: values.category,
        description: values.description || "",
        basePrice: Number(values.basePrice),
        active: Boolean(values.active),
      };
      if (editing) {
        await servicesAPI.update(editing._id, payload);
        setSuccessMsg(`Updated service "${payload.name}".`);
        cancelEdit();
      } else {
        await servicesAPI.create(payload);
        setSuccessMsg(`Created service "${payload.name}".`);
        cancelEdit();
      }
      await loadServices();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleActive = async (srv) => {
    setError("");
    try {
      await servicesAPI.update(srv._id, { active: !srv.active });
      await loadServices();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Catalog Management</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          Categories &amp; Services
        </h1>
        <p className="text-xs text-[#30352F] mt-1">
          Backend enforces four core categories (Home, Health, Bills, Tutoring). Manage active services and fixed PKR pricing below.
        </p>
      </div>

      {/* Backend Categories Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CATEGORIES.map((c) => {
          const count = services.filter((s) => s.category === c.id).length;
          return (
            <div key={c.id} className="citrus-card p-4">
              <span className="font-mono text-xs font-bold text-[#9A9E96]">
                {c.number} / {c.id.toUpperCase()}
              </span>
              <h3 className="font-display text-base font-bold uppercase mt-1">
                {c.label}
              </h3>
              <p className="text-xs text-[#30352F] mt-0.5">{count} service(s)</p>
            </div>
          );
        })}
      </div>

      <ErrorBanner message={error} onRetry={loadServices} />

      {successMsg && (
        <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Create / Edit Service Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="citrus-card p-6 shadow-citrus space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold uppercase">
            {editing ? `Edit Service: ${editing.name}` : "Add New Service"}
          </h2>
          {editing && (
            <button type="button" onClick={cancelEdit} className="btn-ghost text-xs">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="citrus-label">Service Name</label>
            <input
              type="text"
              placeholder="e.g. Solar Inverter Check"
              className="citrus-input"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#D94C4C]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="citrus-label">Category</label>
            <select className="citrus-input" {...register("category")}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} ({c.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="citrus-label">Base Price (PKR)</label>
            <input
              type="number"
              min={1}
              className="citrus-input font-mono"
              {...register("basePrice")}
            />
            {errors.basePrice && (
              <p className="mt-1 text-xs text-[#D94C4C]">
                {errors.basePrice.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-9">
            <label className="citrus-label">Description</label>
            <input
              type="text"
              placeholder="Short description shown to customers..."
              className="citrus-input"
              {...register("description")}
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-lime w-full justify-center text-xs"
            >
              <Plus className="w-4 h-4" />
              {isSubmitting
                ? "Saving..."
                : editing
                ? "Save Changes"
                : "Create Service"}
            </button>
          </div>
        </div>
      </form>

      {/* Services Table */}
      {loading ? (
        <SkeletonTable rows={6} />
      ) : (
        <div className="citrus-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Base Price</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADDD3]">
              {services.map((s) => (
                <tr key={s._id} className="hover:bg-[#F4F3EB]/50">
                  <td className="py-3 px-4">
                    <p className="font-display font-bold">{s.name}</p>
                    <p className="text-xs text-[#9A9E96]">{s.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs uppercase">
                    {s.category}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    {formatPKR(s.basePrice)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        s.active
                          ? "bg-[#3A9D66]/15 border-[#3A9D66] text-[#226e44]"
                          : "bg-[#9A9E96]/15 border-[#9A9E96] text-[#30352F]"
                      }`}
                    >
                      {s.active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        className="btn-outline px-2.5 py-1 text-[11px]"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(s)}
                        className="btn-ghost px-2.5 py-1 text-[11px] border border-[#DADDD3]"
                      >
                        <Power className="w-3 h-3" />
                        {s.active ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
