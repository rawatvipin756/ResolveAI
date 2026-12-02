import { useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";

function CreateTicket() {
  const [customerName, setCustomerName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setAnalysis(null);

    try {
      const response = await API.post("/tickets", {
        customer_name: customerName,
        message: message,
      });

      setAnalysis(response.data.ai_analysis);
      toast.success("Ticket created successfully!");

      setCustomerName("");
      setMessage("");
    } catch (error) {
  console.error("Error:", error.message);
  console.error("Backend response:", error.response?.data);
  console.error("Status:", error.response?.status);

  toast.error(
    error.response?.data?.detail || "Failed to create ticket."
  );
} finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 p-8">
      <h2 className="text-3xl font-bold">Create Ticket</h2>
      <p className="text-slate-400 mt-2 mb-8">
        Submit a customer issue for AI-powered analysis.
      </p>

      <div className="max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="block mb-2 text-slate-300">
              Customer Name
            </label>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block mb-2 text-slate-300">
              Customer Issue
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the customer's problem..."
              rows="6"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-lg font-medium"
          >
            {loading ? "Analyzing..." : "Create Ticket"}
          </button>

        </form>
      </div>

      {analysis && (
        <div className="max-w-3xl mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-5">
            AI Analysis
          </h3>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-slate-400 text-sm">Category</p>
              <p className="font-medium mt-1">{analysis.category}</p>
            </div>

            <div>
              <p className="text-slate-400 text-sm">Priority</p>
              <p className="font-medium mt-1">{analysis.priority}</p>
            </div>

            <div>
              <p className="text-slate-400 text-sm">Sentiment</p>
              <p className="font-medium mt-1">{analysis.sentiment}</p>
            </div>
          </div>

          <div className="mb-5">
            <p className="text-slate-400 text-sm">Summary</p>
            <p className="mt-2">{analysis.summary}</p>
          </div>

          <div>
            <p className="text-slate-400 text-sm">Suggested Reply</p>
            <p className="mt-2 leading-7">{analysis.suggested_reply}</p>
          </div>
        </div>
      )}
    </main>
  );
}

export default CreateTicket;