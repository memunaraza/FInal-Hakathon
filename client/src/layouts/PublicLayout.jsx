import { Outlet } from "react-router-dom";
import PublicNavbar from "../components/navigation/PublicNavbar";
import Footer from "../components/navigation/Footer";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EB] text-[#171917]">
      <PublicNavbar />
      <main className="flex-1">{children || <Outlet />}</main>
      <Footer />
    </div>
  );
}
