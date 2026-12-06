import { Link } from "react-router-dom";
import BrandMark from "../common/BrandMark";

export default function Footer() {
  return (
    <footer className="bg-[#171917] text-[#F4F3EB] border-t border-[#30352F] no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#30352F]">
          <div className="md:col-span-5 space-y-4">
            <BrandMark to="/" theme="dark" showTagline size="lg" />
            <p className="text-sm text-[#9A9E96] max-w-sm leading-relaxed">
              Pakistan&apos;s verified home, health, and neighborhood assistance platform. Built with transparent pricing, real-time tracking, and vetted professionals.
            </p>
            <div className="inline-flex items-center gap-2 border border-[#30352F] px-3 py-1.5 text-[11px] uppercase tracking-widest text-[#D5FF36]">
              <span className="w-2 h-2 bg-[#D5FF36]" />
              Karachi · Lahore · Islamabad
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#D5FF36]">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#9A9E96]">
              <li>
                <Link to="/explore" className="hover:text-[#F4F3EB] transition">
                  Explore Services
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#F4F3EB] transition">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/track" className="hover:text-[#F4F3EB] transition">
                  Track Booking
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#F4F3EB] transition">
                  Book Now
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#D5FF36]">
              Categories
            </h4>
            <ul className="space-y-2 text-sm text-[#9A9E96]">
              <li>
                <Link to="/explore?category=home" className="hover:text-[#F4F3EB] transition">
                  Home Services
                </Link>
              </li>
              <li>
                <Link to="/explore?category=health" className="hover:text-[#F4F3EB] transition">
                  Health &amp; Care
                </Link>
              </li>
              <li>
                <Link to="/explore?category=bills" className="hover:text-[#F4F3EB] transition">
                  Bills &amp; Errands
                </Link>
              </li>
              <li>
                <Link to="/explore?category=tutoring" className="hover:text-[#F4F3EB] transition">
                  Home Tutoring
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#D5FF36]">
              Account &amp; Partners
            </h4>
            <ul className="space-y-2 text-sm text-[#9A9E96]">
              <li>
                <Link to="/login" className="hover:text-[#F4F3EB] transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#F4F3EB] transition">
                  Create Customer Account
                </Link>
              </li>
              <li>
                <Link to="/signup?role=provider" className="hover:text-[#D5FF36] transition text-[#F4F3EB]">
                  Become a Verified Provider →
                </Link>
              </li>
              <li>
                <Link to="/signup?role=admin" className="hover:text-[#F4F3EB] transition">
                  Admin Invite Registration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9A9E96]">
          <p>© {new Date().getFullYear()} SAHULAT. Everyday Help. Reimagined.</p>
          <p className="font-mono uppercase tracking-wider">
            Design System: Electric Citrus
          </p>
        </div>
      </div>
    </footer>
  );
}
