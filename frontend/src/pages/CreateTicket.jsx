
import { useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";

function CreateTicket() {
  const [customerName, setCustomerName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [ticketId, setTicketId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setAnalysis(null);
    setStreamingText("");
    setTicketId("");

    try {
      const response = await fetch(
        `${API.defaults.baseURL}/tickets/stream`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customer_name: customerName,
            message: message,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to analyze ticket");
      }

      if (!response.body) {
        throw new Error("Streaming is not supported by this response");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let completed = false;

      const processEvent = (eventBlock) => {
        const data = eventBlock
          .split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart())
          .join("\n");

        if (!data) return;

        const event = JSON.parse(data);

        if (event.type === "token") {
          setStreamingText((previous) => previous + event.content);
        }

        if (event.type === "complete") {
          setAnalysis(event.ticket.ai_analysis);
          setTicketId(event.ticket.ticket_id);
          completed = true;
          setStreamingText("");
          toast.success("Ticket created successfully!");
          setCustomerName("");
          setMessage("");
        }

        if (event.type === "error") {
          throw new Error(event.message);
        }
      };

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || "";

        for (const eventBlock of events) {
          processEvent(eventBlock);
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        processEvent(buffer);
      }

      if (!completed) {
        throw new Error("Stream ended before ticket creation completed");
      }
    } catch (error) {
      console.error("Streaming error:", error);
      toast.error(error.message || "Failed to create ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold">
          Create Ticket
        </h2>

        <p className="text-slate-400 text-sm sm:text-base mt-2">
          Submit a customer issue for AI-powered analysis.
        </p>
      </div>

      {/* Ticket Form */}
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          <div>
            <label className="block mb-2 text-sm sm:text-base text-slate-300">
              Customer Name
            </label>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              required
              disabled={loading}
              className="w-full min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm sm:text-base outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm sm:text-base text-slate-300">
              Customer Issue
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the customer's problem..."
              rows="6"
              required
              disabled={loading}
              className="w-full min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm sm:text-base outline-none focus:border-blue-500 resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-lg font-medium text-sm sm:text-base transition"
          >
            {loading ? "AI is analyzing..." : "Analyze & Create Ticket"}
          </button>
        </form>
      </div>

      {/* Live AI Streaming */}
      {loading && (
        <div className="w-full max-w-3xl mt-6 sm:mt-8 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-w-0">
          <h3 className="text-base sm:text-lg font-semibold mb-4 text-blue-400">
            AI Analysis in Progress...
          </h3>

          <pre className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap break-words leading-6 sm:leading-7 overflow-hidden">
            {streamingText || "Waiting for AI response..."}
          </pre>

          <p className="text-xs text-slate-500 mt-4">
            Generating analysis...
          </p>
        </div>
      )}

      {/* Completed AI Analysis */}
      {analysis && (
        <div className="w-full max-w-3xl mt-6 sm:mt-8 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <h3 className="text-lg sm:text-xl font-semibold">
              AI Analysis
            </h3>

            <span className="text-xs text-green-400">
              Ticket saved successfully
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-5 break-all">
            Ticket ID: {ticketId}
          </p>

          {/* AI Insights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-800/60 rounded-lg p-3">
              <p className="text-slate-400 text-xs sm:text-sm">Category</p>
              <p className="font-medium mt-1 break-words">
                {analysis.category}
              </p>
            </div>

            <div className="bg-slate-800/60 rounded-lg p-3">
              <p className="text-slate-400 text-xs sm:text-sm">Priority</p>
              <p className="font-medium mt-1 break-words">
                {analysis.priority}
              </p>
            </div>

            <div className="bg-slate-800/60 rounded-lg p-3">
              <p className="text-slate-400 text-xs sm:text-sm">Sentiment</p>
              <p className="font-medium mt-1 break-words">
                {analysis.sentiment}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="mb-5">
            <p className="text-slate-400 text-sm">Summary</p>
            <p className="mt-2 text-sm sm:text-base leading-7 break-words">
              {analysis.summary}
            </p>
          </div>

          {/* Suggested Reply */}
          <div>
            <p className="text-slate-400 text-sm">Suggested Reply</p>
            <p className="mt-2 text-sm sm:text-base leading-7 break-words">
              {analysis.suggested_reply}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

export default CreateTicket;
