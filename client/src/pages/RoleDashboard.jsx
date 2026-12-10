import { useAuth } from "../context/AuthContext";
import CustomerDashboard from "./customer/Dashboard";
import ProviderDashboard from "./provider/Dashboard";

export default function RoleDashboard() {
  const { user } = useAuth();
  return user?.role === "provider" ? <ProviderDashboard /> : <CustomerDashboard />;
}
