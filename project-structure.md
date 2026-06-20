Shreeji - Project Directory Structure (MERN Stack)
This document outlines the file and folder structure for the entire application. This organization is crucial for maintaining a clean and scalable codebase as the project grows.

Root Directory
Shreeji/
├── backend/      # Contains the entire Node.js, Express, and MongoDB backend
└── frontend/     # Contains the entire React frontend application

/backend (Node.js, Express.js & MongoDB)
The backend is the engine of our application. It handles all business logic, data processing, user authentication, and communication with the MongoDB database.

backend/
├── src/                    # Source code for the application
│   ├── api/                # API route definitions grouped by feature
│   │   ├── production.routes.js
│   │   └── user.routes.js
│   ├── controllers/        # Logic to handle incoming requests from the frontend
│   │   ├── production.controller.js
│   │   └── auth.controller.js
│   ├── middleware/         # Functions that run before controllers (e.g., for security)
│   │   └── auth.middleware.js
│   ├── models/             # Mongoose schemas that define our MongoDB collections
│   │   ├── master.model.js
│   │   ├── machine.model.js
│   │   ├── process.model.js
│   │   ├── productionLog.model.js
│   │   └── user.model.js
│   ├── config/             # Configuration files
│   │   └── db.js           # Database connection logic
│   ├── utils/              # Utility functions (e.g., error handlers, password hashing)
│   │   └── asyncHandler.js
│   ├── app.js              # Main Express application setup and middleware
│   └── server.js           # Server entry point (starts the server)
│
├── .env                    # Environment variables (database URL, secrets, port)
├── .gitignore              # Files to be ignored by Git (e.g., node_modules, .env)
└── package.json            # Project dependencies and scripts

/frontend (React Application)
The frontend is the user interface that the owner, managers, and employees will interact with. It is what they will see and click on in their web browser.

frontend/
├── public/                 # Static assets like index.html, favicon.ico
│   └── index.html
├── src/
│   ├── assets/             # Images, fonts, and other static assets
│   ├── components/         # Reusable UI components (e.g., Chart, KPICard, Button, Navbar)
│   ├── hooks/              # Custom React hooks (e.g., useApi, useAuth)
│   ├── pages/              # Main application pages/views
│   │   ├── DashboardPage.jsx
│   │   ├── LoginPage.jsx
│   │   └── DataEntryPage.jsx
│   ├── services/           # Functions for making API calls to the backend
│   │   └── apiService.js
│   ├── context/            # React Context for global state management (e.g., AuthContext)
│   │   └── AuthContext.jsx
│   ├── App.jsx             # Main component with routing logic (using React Router)
│   ├── index.css           # Global CSS styles (using Tailwind CSS)
│   └── index.jsx           # Entry point of the React application
│
├── .env                    # Environment variables for the frontend (e.g., API base URL)
├── .gitignore              # Files to be ignored by Git
├── package.json            # Project dependencies and scripts
└── tailwind.config.js      # Configuration file for Tailwind CSS



  apiKey: "AIzaSyABqNvWGB6nuP6gHvCRL07db6y-UxK257w",
  authDomain: "shreeji-prints.firebaseapp.com",
  projectId: "shreeji-prints",
  storageBucket: "shreeji-prints.firebasestorage.app",
  messagingSenderId: "367632065467",
  appId: "1:367632065467:web:0c4f042576ab0bdf461a9e",
  measurementId: "G-8C75404TS5"