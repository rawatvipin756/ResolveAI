
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

function Tickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets");
      setTickets(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleStatusChange = async (ticketId, status) => {
    try {
      await API.patch(`/tickets/${ticketId}`, { status });

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.ticket_id === ticketId
            ? { ...ticket, status }
            : ticket
        )
      );

      toast.success("Status updated successfully");
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.detail || "Failed to update status"
      );
    }
  };

  const handleDelete = async (ticketId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/tickets/${ticketId}`);

      setTickets((previous) =>
        previous.filter((ticket) => ticket.ticket_id !== ticketId)
      );

      toast.success("Ticket deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.detail || "Failed to delete ticket"
      );
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const query = search.toLowerCase();

    const matchesSearch =
      ticket.customer_name?.toLowerCase().includes(query) ||
      ticket.message?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      ticket.ai_analysis?.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Critical":
        return "text-red-400 bg-red-400/10";
      case "High":
        return "text-orange-400 bg-orange-400/10";
      case "Medium":
        return "text-yellow-400 bg-yellow-400/10";
      case "Low":
        return "text-green-400 bg-green-400/10";
      default:
        return "text-slate-400 bg-slate-400/10";
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case "Positive":
        return "text-green-400";
      case "Negative":
        return "text-red-400";
      case "Neutral":
        return "text-yellow-400";
      default:
        return "text-slate-400";
    }
  };

  return (
    <main className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold">Tickets</h2>
        <p className="text-slate-400 text-sm sm:text-base mt-2">
          Manage and track all customer support tickets.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <input
          type="text"
          placeholder="Search customer or issue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="w-full min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
        >
          <option value="All">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Ticket Count */}
      <p className="text-sm text-slate-400 mb-4">
        Showing {filteredTickets.length} of {tickets.length} tickets
      </p>

      {loading ? (
        <p className="text-slate-400">Loading tickets...</p>
      ) : (
        <>
          {/* Mobile Ticket Cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.ticket_id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 min-w-0"
              >
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold break-words">
                      {ticket.customer_name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(ticket.created_at)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                      ticket.ai_analysis?.priority
                    )}`}
                  >
                    {ticket.ai_analysis?.priority || "N/A"}
                  </span>
                </div>

                <p className="text-sm text-slate-400 leading-relaxed mb-4 break-words">
                  {ticket.message}
                </p>

                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Category</p>
                    <p className="text-slate-300 break-words">
                      {ticket.ai_analysis?.category || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 mb-1">Sentiment</p>
                    <p className={getSentimentColor(ticket.ai_analysis?.sentiment)}>
                      {ticket.ai_analysis?.sentiment || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-4 space-y-3">
                  <div>
                    <label className="text-xs text-slate-500 block mb-2">
                      Ticket Status
                    </label>

                    <select
                      value={ticket.status || "Open"}
                      onChange={(e) =>
                        handleStatusChange(ticket.ticket_id, e.target.value)
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        navigate(`/tickets/${ticket.ticket_id}`)
                      }
                      className="flex-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 text-sm font-medium"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleDelete(ticket.ticket_id)}
                      className="px-4 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredTickets.length === 0 && (
              <p className="text-center text-slate-400 py-10 bg-slate-900 rounded-xl border border-slate-800">
                No tickets found.
              </p>
            )}
          </div>

          {/* Desktop and Tablet Table */}
          <div className="hidden md:block overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-800 text-slate-300">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Sentiment</th>
                  <th className="p-4">Created</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.ticket_id}
                    className="border-t border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="p-4">
                      <p className="font-medium">{ticket.customer_name}</p>
                      <p className="text-sm text-slate-400 max-w-xs truncate">
                        {ticket.message}
                      </p>
                    </td>

                    <td className="p-4 text-slate-300">
                      {ticket.ai_analysis?.category || "N/A"}
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.ai_analysis?.priority)}`}>
                        {ticket.ai_analysis?.priority || "N/A"}
                      </span>
                    </td>

                    <td className={`p-4 ${getSentimentColor(ticket.ai_analysis?.sentiment)}`}>
                      {ticket.ai_analysis?.sentiment || "N/A"}
                    </td>

                    <td className="p-4 text-slate-400 whitespace-nowrap">
                      {formatDate(ticket.created_at)}
                    </td>

                    <td className="p-4">
                      <select
                        value={ticket.status || "Open"}
                        onChange={(e) =>
                          handleStatusChange(ticket.ticket_id, e.target.value)
                        }
                        className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <button
                        onClick={() =>
                          navigate(`/tickets/${ticket.ticket_id}`)
                        }
                        className="text-blue-400 hover:text-blue-300 mr-4"
                      >
                        View
                      </button>

                      <button
                        onClick={() => handleDelete(ticket.ticket_id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">
                      No tickets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}

export default Tickets;
