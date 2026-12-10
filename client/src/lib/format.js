export const money = (n) => `PKR ${Number(n || 0).toLocaleString("en-PK")}`;

export const fmtDate = (d) =>
  d ? new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d)) : "";

// value of <input type="datetime-local"> -> ISO string for the API
export const toISO = (local) => new Date(local).toISOString();

export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
