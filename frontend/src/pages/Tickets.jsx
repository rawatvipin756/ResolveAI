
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

  // Fetch all tickets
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

  // Format creation date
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

  // Update ticket status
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

  // Delete ticket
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

  // Search and filters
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
    <main className="flex-1 min-w-0 p-5 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Tickets</h2>
        <p className="text-slate-400 mt-2">
          Manage and track all customer support tickets.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Search customer or issue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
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

      {/* Tickets Table */}
      {loading ? (
        <p className="text-slate-400">Loading tickets...</p>
      ) : (
        <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
          <table className="w-full min-w-[1050px] text-left">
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
                  {/* Customer */}
                  <td className="p-4">
                    <p className="font-medium">
                      {ticket.customer_name}
                    </p>
                    <p className="text-sm text-slate-400 max-w-xs truncate">
                      {ticket.message}
                    </p>
                  </td>

                  {/* Category */}
                  <td className="p-4 text-slate-300">
                    {ticket.ai_analysis?.category || "N/A"}
                  </td>

                  {/* Priority */}
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                        ticket.ai_analysis?.priority
                      )}`}
                    >
                      {ticket.ai_analysis?.priority || "N/A"}
                    </span>
                  </td>

                  {/* Sentiment */}
                  <td
                    className={`p-4 ${getSentimentColor(
                      ticket.ai_analysis?.sentiment
                    )}`}
                  >
                    {ticket.ai_analysis?.sentiment || "N/A"}
                  </td>

                  {/* Created Date */}
                  <td className="p-4 text-slate-400 whitespace-nowrap">
                    {formatDate(ticket.created_at)}
                  </td>

                  {/* Status */}
                  <td className="p-4">
                    <select
                      value={ticket.status || "Open"}
                      onChange={(e) =>
                        handleStatusChange(
                          ticket.ticket_id,
                          e.target.value
                        )
                      }
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>

                  {/* Actions */}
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
                  <td
                    colSpan="7"
                    className="p-8 text-center text-slate-400"
                  >
                    No tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default Tickets;
