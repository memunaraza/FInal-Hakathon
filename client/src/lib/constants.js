export const CATEGORIES = ["home", "health", "bills", "tutoring"];

export const STATUSES = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

// Same state machine as the server (config/constants.js). The server is the real gatekeeper,
// this only decides which buttons to show.
export const TRANSITIONS = {
  Requested: { Accepted: ["provider"], Cancelled: ["customer", "admin"] },
  Accepted: { "On the way": ["provider"], Cancelled: ["customer", "provider", "admin"] },
  "On the way": { "In Progress": ["provider"], Cancelled: ["admin"] },
  "In Progress": { Completed: ["provider"], Cancelled: ["admin"] },
};

export const STATUS_STYLE = {
  Requested: "bg-amber-50 text-amber-800 border-amber-200",
  Accepted: "bg-sky-50 text-sky-800 border-sky-200",
  "On the way": "bg-indigo-50 text-indigo-800 border-indigo-200",
  "In Progress": "bg-violet-50 text-violet-800 border-violet-200",
  Completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

export const STEPS = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];

export const CATEGORY_LABEL = { home: "Home services", health: "Health", bills: "Bills", tutoring: "Tutoring" };

export const CATEGORY_IMAGE = {
  home: "photo-1581578731548-c64695cc6952",
  health: "photo-1576091160399-112ba8d25d1d",
  tutoring: "photo-1509062522246-3755977927d7",
  bills: "photo-1554224155-6726b3ff858f",
};

export const homeFor = (role) => (role === "admin" ? "/admin" : role === "provider" ? "/provider/jobs" : "/services");
