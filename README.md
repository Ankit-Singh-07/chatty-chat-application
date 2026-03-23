# Chat Application

A modern real-time chat application built with React, Node.js, Express, and Socket.IO.

## Features

- **Real-time messaging with Socket.IO**: Instant message delivery and updates without page refresh
- **User authentication and authorization**: Secure login, registration, and protected routes
- **Theme customization**: Choose between Blue and Dark themes for personalized experience
- **Message notifications**: Real-time alerts with customizable sound options
- **Read receipts and last seen status**: Know when messages are delivered and read
- **Responsive design**: Optimized interface for mobile, tablet, and desktop devices

## Tech Stack

### Frontend
- React with Vite
- Tailwind CSS with DaisyUI
- Socket.IO Client
- Zustand for state management
- React Router for navigation
- Axios for API requests

### Backend
- Node.js with Express
- Socket.IO for real-time communication
- MongoDB with Mongoose
- JWT for authentication

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/chat-app.git
cd chat-app
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Set up environment variables
Create a `.env` file in the backend directory with the following variables:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chat_app
JWT_SECRET=your_jwt_secret
```

4. Install frontend dependencies
```bash
cd ../frontend
npm install
```

### Running the Application

1. Start the backend server
```bash
cd backend
npm run dev
```

2. Start the frontend development server
```bash
cd frontend
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Project Structure

```
chat_app/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── lib/
│   │   └── index.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── store/
    │   ├── constants/
    │   ├── lib/
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json