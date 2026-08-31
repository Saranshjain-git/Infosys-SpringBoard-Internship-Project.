# PolicyGPT - Government Policy Intelligence Platform

PolicyGPT is a full-stack production-ready application that delivers comprehensive government policy and public scheme insights with advanced search, eligibility checking, and analytics dashboard tools.

## Project Structure

```
PolicyGPT/
├── backend/          # Node.js/Express MVC API server with MongoDB
├── frontend/         # React, Vite, Tailwind CSS v4 dashboard client
└── README.md         # Full-stack documentation
```

## Running the Application

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [MongoDB](https://www.mongodb.com/) (Optional: the backend automatically launches an in-memory MongoDB Server if a local instance is not running)

### Setup & Launch

#### 1. Backend Server
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Boot the server (runs on port `5000` by default):
   ```bash
   npm run dev
   ```

#### 2. Frontend Client
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173`.
