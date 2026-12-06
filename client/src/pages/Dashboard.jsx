import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="py-8">
      <h2 className="text-2xl font-bold">Welcome, {user.name}</h2>
      <p className="mt-1 text-slate-600">
        {user.email} &middot; role: {user.role}
      </p>
      <div className="mt-6 rounded-xl border bg-white p-6 text-slate-500">
        Your feature goes here. Use the <code>api</code> helper from <code>src/lib/api.js</code> for
        authenticated requests, e.g. <code>api.get("/your-route")</code>.
      </div>
    </div>
  );
}
