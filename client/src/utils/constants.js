export const BOOKING_STATUS = {
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  ON_THE_WAY: "On the way",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const BOOKING_STATUSES = [
  BOOKING_STATUS.REQUESTED,
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.ON_THE_WAY,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.COMPLETED,
  BOOKING_STATUS.CANCELLED,
];

export const ACTIVE_STATUSES = [
  BOOKING_STATUS.REQUESTED,
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.ON_THE_WAY,
  BOOKING_STATUS.IN_PROGRESS,
];

// Matches server/src/config/constants.js TRANSITIONS exactly
export const ALLOWED_TRANSITIONS = {
  [BOOKING_STATUS.REQUESTED]: {
    [BOOKING_STATUS.ACCEPTED]: ["provider"],
    [BOOKING_STATUS.CANCELLED]: ["customer", "admin"],
  },
  [BOOKING_STATUS.ACCEPTED]: {
    [BOOKING_STATUS.ON_THE_WAY]: ["provider"],
    [BOOKING_STATUS.CANCELLED]: ["customer", "provider", "admin"],
  },
  [BOOKING_STATUS.ON_THE_WAY]: {
    [BOOKING_STATUS.IN_PROGRESS]: ["provider"],
    [BOOKING_STATUS.CANCELLED]: ["admin"],
  },
  [BOOKING_STATUS.IN_PROGRESS]: {
    [BOOKING_STATUS.COMPLETED]: ["provider"],
    [BOOKING_STATUS.CANCELLED]: ["admin"],
  },
};

export const CATEGORIES = [
  {
    id: "home",
    number: "01",
    label: "Home Services",
    shortLabel: "Home",
    tagline: "AC repair, plumbing, electrical & deep cleaning",
    subServices: ["AC Repair", "Plumbing", "Electrical", "Home Cleaning"],
    image:
      "https://images.unsplash.com/photo-1581578731548-c6464f3c3d64?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "health",
    number: "02",
    label: "Health & Care",
    shortLabel: "Health",
    tagline: "Doctor home visits, nursing & doorstep lab sampling",
    subServices: ["Doctor Home Visit", "Lab Sampling", "Nursing Care", "Physiotherapy"],
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "bills",
    number: "03",
    label: "Bills & Errands",
    shortLabel: "Bills",
    tagline: "Utility bill runs, bank queues & verified doorstep errands",
    subServices: ["Utility Bill Payment", "Document Runs", "Verified Errands"],
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "tutoring",
    number: "04",
    label: "Home Tutoring",
    shortLabel: "Tutoring",
    tagline: "Matric, O/A-Levels & STEM home coaching",
    subServices: ["Maths Tutoring", "Science & Physics", "O/A Level Prep"],
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const POPULAR_AREAS = [
  { value: "gulshan", label: "Gulshan-e-Iqbal, Karachi" },
  { value: "dha", label: "DHA, Karachi / Lahore" },
  { value: "clifton", label: "Clifton, Karachi" },
  { value: "pechs", label: "PECHS, Karachi" },
  { value: "bahadurabad", label: "Bahadurabad, Karachi" },
  { value: "gulberg", label: "Gulberg, Lahore" },
  { value: "model town", label: "Model Town, Lahore" },
  { value: "johar town", label: "Johar Town, Lahore" },
  { value: "f-6", label: "Sector F-6, Islamabad" },
  { value: "f-7", label: "Sector F-7, Islamabad" },
];

export const ROLE_HOME_PATH = {
  customer: "/customer",
  provider: "/provider",
  admin: "/admin",
};
