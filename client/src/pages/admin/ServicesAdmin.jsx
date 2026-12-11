import { useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil, Plus, Search } from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { CATEGORIES, CATEGORY_LABEL } from "../../lib/constants";
import { money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useToast } from "../../context/ToastContext";
import { Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pagination } from "../../components/ui";

function ServiceForm({ service, onCancel, onDone }) {
  const toast = useToast();
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: service?.name || "",
      category: service?.category || "home",
      subcategory: service?.subcategory || "",
      description: service?.description || "",
      basePrice: service?.basePrice || "",
      imageUrl: service?.imageUrl || "",
      areas: service?.areas?.join(", ") || "",
      available: service ? Boolean(service.available) : true,
    },
  });

  const onSubmit = async (values) => {
    setError("");
    const payload = {
      name: values.name.trim(),
      category: values.category,
      subcategory: values.subcategory.trim(),
      description: values.description.trim(),
      basePrice: Number(values.basePrice),
      imageUrl: values.imageUrl.trim(),
      areas: values.areas.split(",").map((area) => area.trim().toLowerCase()).filter(Boolean),
      available: Boolean(values.available),
    };
    try {
      if (service) {
        await api.patch(`/services/${service._id}`, payload);
        toast.success("Service updated");
      } else {
        await api.post("/services", payload);
        reset({ category: "home", available: true });
        toast.success("Service created");
      }
      onDone();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ErrorBox message={error} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Service name" error={errors.name?.message}>
          <input className="input" {...register("name", { required: "A service name is required", minLength: { value: 2, message: "Use at least 2 characters" }, maxLength: { value: 80, message: "Maximum 80 characters" } })} />
        </Field>
        <Field label="Category">
          <select className="input" {...register("category", { required: true })}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{CATEGORY_LABEL[category]}</option>)}
          </select>
        </Field>
        <Field label="Subcategory (optional)" error={errors.subcategory?.message}>
          <input className="input" {...register("subcategory", { maxLength: { value: 80, message: "Maximum 80 characters" } })} />
        </Field>
        <Field label="Base price (PKR)" error={errors.basePrice?.message}>
          <input type="number" min="1" max="1000000" step="1" className="input" {...register("basePrice", {
            required: "A price is required",
            min: { value: 1, message: "Price must be at least PKR 1" },
            max: { value: 1000000, message: "Price cannot exceed PKR 1,000,000" },
            validate: (value) => Number.isInteger(Number(value)) || "Enter a whole number",
          })} />
        </Field>
      </div>
      <Field label="Description" error={errors.description?.message}>
        <textarea rows={3} className="input" {...register("description", { maxLength: { value: 500, message: "Maximum 500 characters" } })} />
      </Field>
      <Field label="Image URL (optional)" error={errors.imageUrl?.message}>
        <input type="url" className="input" placeholder="https://…" {...register("imageUrl", {
          validate: (value) => !value || /^https?:\/\/.+/i.test(value) || "Enter a valid http(s) URL",
        })} />
      </Field>
      <Field label="Service areas (comma separated; leave blank for all areas)" error={errors.areas?.message}>
        <input className="input" placeholder="gulshan, dha" {...register("areas", {
          validate: (value) => {
            const areas = value.split(",").map((area) => area.trim()).filter(Boolean);
            return areas.length <= 100 && areas.every((area) => area.length >= 2 && area.length <= 60) || "Areas must be 2–60 characters, with no more than 100 areas";
          },
        })} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="accent-lime-500" {...register("available")} />
        Available for new bookings
      </label>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        {onCancel && <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>}
        <button className="btn btn-sage" disabled={isSubmitting}>{isSubmitting ? "Saving…" : service ? "Save changes" : "Create service"}</button>
      </div>
    </form>
  );
}

export default function ServicesAdmin() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deactivating, setDeactivating] = useState(null);
  const { data, loading, error, reload } = useFetch("/services", { search: search || undefined, page, limit: 10 });

  const changeActivation = async (service) => {
    if (service.active) {
      setDeactivating(service);
      return;
    }
    try {
      await api.patch(`/services/${service._id}`, { active: true, available: true });
      toast.success("Service reactivated");
      reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    }
  };

  const deactivateService = async () => {
    if (!deactivating) return;
    try {
      await api.delete(`/services/${deactivating._id}`);
      toast.success("Service deactivated");
      setDeactivating(null);
      reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      setDeactivating(null);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Marketplace catalogue" title="Service" italic="management" />
      <section className="card mb-6">
        <div className="mb-4 flex items-center gap-2">
          <Plus size={16} className="text-sage" />
          <h2 className="font-semibold">Add a service</h2>
        </div>
        <ServiceForm onDone={() => reload()} />
      </section>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow mb-1">Current catalogue</p><h2 className="text-xl font-semibold">Services</h2></div>
        <label className="relative w-full sm:max-w-xs">
          <span className="sr-only">Search services</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input className="input pl-9" placeholder="Search catalogue" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        </label>
      </div>
      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No services match your search." />}
      <div className="space-y-3">
        {data?.data.map((service) => (
          <article key={service._id} className={`card flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${service.active ? "" : "opacity-60"}`}>
            <div className="flex min-w-0 items-start gap-4">
              {service.imageUrl ? (
                <img src={service.imageUrl} alt="" className="h-16 w-16 shrink-0 object-cover" loading="lazy" />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center bg-sage-light font-serif text-lg italic text-sage-dark">{service.name.slice(0, 1)}</span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{service.name}</h3>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${service.active ? "border-emerald-300/40 bg-emerald-50 text-emerald-700" : "border-line bg-paper text-ink/50"}`}>{service.active ? "Active" : "Inactive"}</span>
                  {!service.available && <span className="rounded-full border border-amber-300/40 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">Unavailable</span>}
                </div>
                <p className="mt-1 text-xs text-ink/55">{CATEGORY_LABEL[service.category]}{service.subcategory ? ` · ${service.subcategory}` : ""} · {money(service.basePrice)}</p>
                <p className="mt-1 text-xs text-ink/45">{service.areas?.length ? service.areas.join(", ") : "All areas"}</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" className="btn btn-light !py-2" onClick={() => setEditing(service)}><Pencil size={13} /> Edit</button>
              <button type="button" className="btn btn-light !py-2" onClick={() => changeActivation(service)}>{service.active ? "Deactivate" : "Reactivate"}</button>
            </div>
          </article>
        ))}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />

      {editing && (
        <Modal title={`Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <ServiceForm
            service={editing}
            onCancel={() => setEditing(null)}
            onDone={() => { setEditing(null); reload(); }}
          />
        </Modal>
      )}
      {deactivating && (
        <Modal title="Deactivate this service?" onClose={() => setDeactivating(null)}>
          <p className="text-sm leading-6 text-ink/65">
            “{deactivating.name}” will no longer be available for new bookings.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-light" onClick={() => setDeactivating(null)}>Keep active</button>
            <button type="button" className="btn btn-danger" onClick={deactivateService}>Deactivate service</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
