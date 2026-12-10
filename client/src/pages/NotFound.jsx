import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="font-serif text-7xl italic text-sage">404</p>
      <p className="mt-2 text-ink/60">This page does not exist.</p>
      <Link to="/" className="btn btn-dark mt-6">Back home</Link>
    </div>
  );
}
