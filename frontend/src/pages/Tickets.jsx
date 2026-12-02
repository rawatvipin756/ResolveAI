
import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const navigate = useNavigate();

  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets");
      setTickets(response.data);
    } catch (error) {
      toast.error("Failed to load tickets");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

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

      toast.success("Status updated");
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) {
      return;
    }

    try {
      await API.delete(`/tickets/${ticketId}`);

      setTickets((previous) =>
        previous.filter((ticket) => ticket.ticket_id !== ticketId)
      );

      toast.success("Ticket deleted");
    } catch (error) {
      toast.error("Failed to delete ticket");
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

  return (
    <main className="flex-1 p-8 min-w-0">
      <h2 className="text-3xl font-bold">Tickets</h2>
      <p className="text-slate-400 mt-2 mb-8">
        Manage and track all customer support tickets.
      </p>

      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Search customer or issue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-52 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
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

      {loading ? (
        <p className="text-slate-400">Loading tickets...</p>
      ) : (
        <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
          <table className="w-full text-left">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Category</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map((ticket) => (
                <tr
                  key={ticket.ticket_id}
                  className="border-t border-slate-800"
                >
                  <td className="p-4">
                    <p className="font-medium">{ticket.customer_name}</p>
                    <p className="text-sm text-slate-400 max-w-xs truncate">
                      {ticket.message}
                    </p>
                  </td>

                  <td className="p-4">
                    {ticket.ai_analysis?.category || "N/A"}
                  </td>

                  <td className="p-4">
                    {ticket.ai_analysis?.priority || "N/A"}
                  </td>

                  <td className="p-4">
                    <select
                      value={ticket.status}
                      onChange={(e) =>
                        handleStatusChange(
                          ticket.ticket_id,
                          e.target.value
                        )
                      }
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-2"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>

                  <td className="p-4">
                    <button
  onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
  className="text-blue-400 hover:text-blue-300 mr-4"
>
  View Details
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
                  <td colSpan="5" className="p-8 text-center text-slate-400">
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
