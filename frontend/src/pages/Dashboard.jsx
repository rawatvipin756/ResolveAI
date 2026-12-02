import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await API.get("/tickets");
        setTickets(response.data);
      } catch (err) {
        setError("Failed to load tickets. Check your backend.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const stats = [
    {
      title: "Total Tickets",
      value: tickets.length,
    },
    {
      title: "Open Tickets",
      value: tickets.filter(
        (ticket) => ticket.status?.toLowerCase() === "open"
      ).length,
    },
    {
      title: "In Progress",
      value: tickets.filter(
        (ticket) => ticket.status?.toLowerCase() === "in progress"
      ).length,
    },
    {
      title: "Resolved",
      value: tickets.filter(
        (ticket) => ticket.status?.toLowerCase() === "resolved"
      ).length,
    },
  ];

  return (
    <main className="flex-1 p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Dashboard</h2>
        <p className="text-slate-400 mt-2">
          Monitor and manage customer support tickets.
        </p>
      </div>

      {loading && (
        <p className="text-slate-400">Loading dashboard...</p>
      )}

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-4 gap-5">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <p className="text-slate-400">{stat.title}</p>
              <h3 className="text-3xl font-bold mt-3">
                {stat.value}
              </h3>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default Dashboard;