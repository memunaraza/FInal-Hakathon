import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="py-20 text-center">
      <h1 className="text-4xl font-extrabold">Your idea goes here</h1>
      <p className="mx-auto mt-4 max-w-xl text-slate-600">
        Landing page placeholder. Replace this once the hackathon theme is announced.
      </p>
      <Link to="/signup" className="btn mt-8">Get started</Link>
    </section>
  );
}
