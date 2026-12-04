
import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await API.get("/tickets");
        setTickets(response.data);
      } catch (error) {
        console.error("Failed to load tickets:", error);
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
      color: "text-blue-400",
    },
    {
      title: "Open Tickets",
      value: tickets.filter(t => t.status === "Open").length,
      color: "text-yellow-400",
    },
    {
      title: "In Progress",
      value: tickets.filter(t => t.status === "In Progress").length,
      color: "text-purple-400",
    },
    {
      title: "Resolved",
      value: tickets.filter(t => t.status === "Resolved").length,
      color: "text-green-400",
    },
    {
      title: "High / Critical",
      value: tickets.filter(t =>
        ["High", "Critical"].includes(t.ai_analysis?.priority)
      ).length,
      color: "text-red-400",
    },
  ];

  const getDistribution = (key) => {
    const counts = {};

    tickets.forEach(ticket => {
      const value =
        key === "status" ? ticket.status : ticket.ai_analysis?.[key];

      if (value) {
        counts[value] = (counts[value] || 0) + 1;
      }
    });

    return Object.entries(counts);
  };

  const categories = getDistribution("category");
  const priorities = getDistribution("priority");

  const Distribution = ({ title, data }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-w-0">
      <h3 className="text-base sm:text-lg font-semibold mb-5">
        {title}
      </h3>

      {data.length === 0 ? (
        <p className="text-slate-400 text-sm">No data available.</p>
      ) : (
        <div className="space-y-5">
          {data.map(([name, count]) => (
            <div key={name}>
              <div className="flex justify-between items-center gap-3 text-sm mb-2">
                <span className="text-slate-300 truncate">{name}</span>
                <span className="text-slate-400 shrink-0">{count}</span>
              </div>

              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{
                    width: `${(count / tickets.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <main className="p-5 sm:p-8">
        <p className="text-slate-400">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold">
          Dashboard
        </h2>
        <p className="text-slate-400 text-sm sm:text-base mt-2">
          Monitor customer support performance and AI ticket insights.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-5 mb-6 sm:mb-8">
        {stats.map(stat => (
          <div
            key={stat.title}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-w-0"
          >
            <p className="text-slate-400 text-xs sm:text-sm">
              {stat.title}
            </p>

            <h3 className={`text-2xl sm:text-3xl font-bold mt-2 sm:mt-3 ${stat.color}`}>
              {stat.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Distribution
          title="Tickets by Category"
          data={categories}
        />

        <Distribution
          title="Tickets by Priority"
          data={priorities}
        />
      </div>
    </main>
  );
}

export default Dashboard;
