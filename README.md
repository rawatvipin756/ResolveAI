# ResolveAI – AI-Powered Customer Support Ticket Management

ResolveAI is an AI-powered customer support ticket management platform that helps support teams analyze, prioritize, and manage customer issues efficiently.

It uses Large Language Models (LLMs) to automatically analyze customer messages, classify tickets, detect sentiment, determine priority, generate issue summaries, and suggest professional customer support replies.

## 🚀 Live Demo

- **Frontend:** https://resolve-54xn45xug-developers-13d8.vercel.app
- **Backend API:** https://resolveai-ekpp.onrender.com
- **API Documentation:** https://resolveai-ekpp.onrender.com/docs

## ✨ Features

- **AI Ticket Analysis:** Automatically analyzes customer support messages using Groq LLM.
- **Automatic Categorization:** Classifies tickets into Billing, Account, Technical, Refund, and General Inquiry.
- **Priority Detection:** Identifies ticket priority as Low, Medium, High, or Critical.
- **Sentiment Analysis:** Detects Positive, Neutral, and Negative customer sentiment.
- **AI-Generated Summaries:** Generates concise summaries of customer issues.
- **Suggested Replies:** Creates professional and empathetic responses for support agents.
- **Streaming AI Responses:** Displays AI-generated analysis progressively using Server-Sent Events (SSE).
- **Ticket Management:** Create, view, update, and delete support tickets.
- **Dashboard Analytics:** Displays ticket statistics and category and priority distributions.
- **Ticket Search and Filtering:** Search tickets and filter them by status and priority.
- **Ticket Details:** View complete ticket information and AI analysis.
- **Copy Suggested Reply:** Copy AI-generated responses for use by support agents.
- **MongoDB Persistence:** Stores tickets and their AI-generated analysis in MongoDB Atlas.

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router DOM
- React Toastify
- Vite

### Backend
- Python
- FastAPI
- PyMongo
- Groq API
- Server-Sent Events (SSE)

### Database
- MongoDB Atlas

### AI
- Large Language Models (LLMs)
- Groq API
- Prompt Engineering
- Structured JSON Output
- Streaming AI Responses

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## 🏗️ Project Architecture

```text
ResolveAI/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   └── db.py
│   │   ├── routes/
│   │   │   └── ticket.py
│   │   ├── schemas/
│   │   │   └── ticket.py
│   │   ├── services/
│   │   │   └── ai_services.py
│   │   └── main.py
│   │
│   ├── .env
│   ├── .gitignore
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   └── package.json
│
└── README.md
```

## ⚙️ Getting Started

Follow these instructions to run ResolveAI locally.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ResolveAI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
GROQ_API_KEY=your_groq_api_key
MONGO_URI=your_mongodb_connection_string
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend runs at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the backend API URL in:

`src/services/api.js`

```javascript
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000",
});

export default API;
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tickets` | Create and analyze a ticket |
| POST | `/tickets/stream` | Create a ticket with streaming AI analysis |
| GET | `/tickets` | Retrieve all tickets |
| GET | `/tickets/{ticket_id}` | Retrieve a specific ticket |
| PATCH | `/tickets/{ticket_id}` | Update ticket status |
| DELETE | `/tickets/{ticket_id}` | Delete a ticket |

## 🧠 How AI Analysis Works

1. A support agent submits a customer's name and issue.
2. The frontend sends the request to the FastAPI backend.
3. The backend sends the customer message to the Groq LLM.
4. The AI analyzes the message and generates structured JSON.
5. The analysis includes:
   - Category
   - Priority
   - Sentiment
   - Summary
   - Suggested Reply
6. The analysis and ticket information are stored in MongoDB Atlas.
7. The frontend displays the results to the support agent.

For streaming requests, the backend sends progressive AI response chunks using Server-Sent Events (SSE).

## 🔐 Environment Variables

The backend requires:

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | API key for accessing Groq LLM |
| `MONGO_URI` | MongoDB Atlas connection string |

**Security:** Never commit your `.env` file or expose API keys in the frontend or GitHub repository.

## 🔮 Future Improvements

- Retrieval-Augmented Generation (RAG) for knowledge-base-based responses.
- AI-powered ticket assignment to support agents.
- Multi-agent AI workflows.
- Advanced analytics and reporting.
- Authentication and role-based access control.
- Integration with external customer support platforms.

## 👨‍💻 Author

**Vipin Singh Rawat**

B.Tech – Computer Science Engineering

Interested in Software Development and AI Engineering.

- GitHub: https://github.com/rawatvipin756
- LinkedIn: https://www.linkedin.com/in/vipin-singh-rawat-287243378/

---

⭐ If you find this project interesting, consider giving it a star!
