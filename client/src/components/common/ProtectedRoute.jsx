import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME_PATH } from "../../utils/constants";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F3EB] flex items-center justify-center">
        <div className="border border-[#171917] bg-white px-6 py-4 shadow-citrus flex items-center gap-3">
          <div className="w-3 h-3 bg-[#D5FF36] border border-[#171917] animate-ping" />
          <span className="font-display text-sm font-semibold uppercase tracking-widest">
            Verifying Sahulat Session...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME_PATH[user.role] || "/"} replace />;
  }

  return children;
}
