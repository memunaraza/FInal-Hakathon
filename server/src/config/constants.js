const STATUS = Object.freeze({
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  ON_THE_WAY: "On the way",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
});

const CATEGORIES = ["home", "health", "bills", "tutoring"];
const ROLES = ["customer", "provider", "admin"];

// State machine: current status -> next status -> roles allowed to make that move.
// Completed and Cancelled are final (no entry = no further moves).
const TRANSITIONS = {
  [STATUS.REQUESTED]: {
    [STATUS.ACCEPTED]: ["provider"],
    [STATUS.CANCELLED]: ["customer", "admin"],
  },
  [STATUS.ACCEPTED]: {
    [STATUS.ON_THE_WAY]: ["provider"],
    [STATUS.CANCELLED]: ["customer", "provider", "admin"],
  },
  [STATUS.ON_THE_WAY]: {
    [STATUS.IN_PROGRESS]: ["provider"],
    [STATUS.CANCELLED]: ["admin"],
  },
  [STATUS.IN_PROGRESS]: {
    [STATUS.COMPLETED]: ["provider"],
    [STATUS.CANCELLED]: ["admin"],
  },
};

module.exports = { STATUS, STATUSES: Object.values(STATUS), CATEGORIES, ROLES, TRANSITIONS };
