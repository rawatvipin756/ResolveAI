
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editedReply, setEditedReply] = useState("");

  const handleCopyReply = async () => {
  try {
    await navigator.clipboard.writeText(editedReply);
    toast.success("Reply copied successfully!");
  } catch (error) {
    toast.error("Unable to copy reply");
  }
};

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const response = await API.get(`/tickets/${ticketId}`);
        setTicket(response.data);
        setEditedReply(
          response.data.ai_analysis?.suggested_reply || ""
        );
      } catch (error) {
        toast.error("Failed to load ticket details");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [ticketId]);

  if (loading) {
    return <main className="flex-1 p-8">Loading ticket...</main>;
  }

  if (!ticket) {
    return (
      <main className="flex-1 p-8">
        <p className="text-red-400">Ticket not found.</p>
        <button onClick={() => navigate("/tickets")} className="text-blue-400 mt-4">
          Back to Tickets
        </button>
      </main>
    );
  }

  const analysis = ticket.ai_analysis || {};

  return (
    <main className="flex-1 min-w-0 p-8">
      <button
        onClick={() => navigate("/tickets")}
        className="text-blue-400 mb-6"
      >
        ← Back to Tickets
      </button>

      <h2 className="text-3xl font-bold mb-2">Ticket Details</h2>
      <p className="text-slate-400 mb-8">
        Review the customer issue and AI analysis.
      </p>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Customer Information</h3>
        <p className="text-slate-400 text-sm">Customer Name</p>
        <p className="mb-4">{ticket.customer_name}</p>

        <p className="text-slate-400 text-sm">Customer Issue</p>
        <p className="mt-2 leading-7">{ticket.message}</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-semibold mb-5">AI Analysis</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div>
            <p className="text-slate-400 text-sm">Category</p>
            <p className="font-medium mt-1">{analysis.category || "N/A"}</p>
          </div>

          <div>
            <p className="text-slate-400 text-sm">Priority</p>
            <p className="font-medium mt-1">{analysis.priority || "N/A"}</p>
          </div>

          <div>
            <p className="text-slate-400 text-sm">Sentiment</p>
            <p className="font-medium mt-1">{analysis.sentiment || "N/A"}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-slate-400 text-sm">AI Summary</p>
          <p className="mt-2 leading-7">{analysis.summary || "No summary available."}</p>
        </div>

        <div>
  <div className="flex items-center justify-between mb-3">
    <p className="text-slate-400 text-sm">AI Suggested Reply</p>

    <button
      onClick={handleCopyReply}
      disabled={!editedReply.trim()}
      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
    >
      Copy Reply
    </button>
  </div>

  <textarea
    value={editedReply}
    onChange={(e) => setEditedReply(e.target.value)}
    rows="6"
    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-4 outline-none focus:border-blue-500"
  />

  <p className="text-slate-500 text-xs mt-2">
    Review and edit the AI-generated reply before sending it to the customer.
  </p>
</div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-3">Ticket Status</h3>
        <p>{ticket.status}</p>
      </div>
    </main>
  );
}

export default TicketDetails;
