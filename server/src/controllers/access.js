// Ownership rule for bookings (the 3rd layer after authentication and role checks):
//  admin    -> every booking
//  customer -> only bookings they created
//  provider -> only bookings assigned to them
// `b.customer` / `b.provider` must be plain ids (not populated documents).
exports.canAccess = (user, b) => {
  if (user.role === "admin") return true;
  if (user.role === "customer") return String(b.customer) === String(user._id);
  if (user.role === "provider") return !!b.provider && String(b.provider) === String(user._id);
  return false;
};
