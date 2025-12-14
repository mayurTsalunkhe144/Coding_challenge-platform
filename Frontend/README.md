# Interactive Code Editor - Frontend

A modern, LeetCode-style coding platform frontend built with React, TypeScript, and TailwindCSS.

## 🚀 Features

- **Interactive Code Editor** with Monaco Editor
- **Challenge Management** - Browse and solve coding challenges
- **Code Execution** - Run and submit code with real-time results
- **User Authentication** - Secure login/register with JWT tokens
- **Submissions Tracking** - View your submission history
- **Leaderboard** - Compete with other users
- **Dark Mode** - Beautiful theme switching
- **GitHub Integration** - Connect your GitHub account

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **ShadCN UI** - Component library
- **React Router v6** - Routing
- **Zustand** - State management
- **TanStack Query** - Data fetching
- **Monaco Editor** - Code editor
- **Framer Motion** - Animations
- **Axios** - HTTP client

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```
VITE_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
npm run dev
```

## 🏗️ Project Structure

```
src/
  api/          # API client functions
  components/   # Reusable components
  hooks/        # Custom React hooks
  layouts/      # Layout components
  pages/        # Page components
  router/       # Routing configuration
  store/        # Zustand stores
  types/        # TypeScript type definitions
  utils/        # Utility functions
```

## 🔐 Authentication

The app uses JWT tokens with automatic refresh. Tokens are stored in localStorage and automatically injected into API requests.

## 🎨 Theming

The app supports light and dark themes. Theme preference is saved in localStorage and persists across sessions.

## 📝 License

MIT


