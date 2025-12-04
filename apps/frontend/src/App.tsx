import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [message, setMessage] = useState<string>('Loading...');
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null);

  useEffect(() => {
    // Fetch hello message from backend
    fetch(`${API_URL}`)
      .then((res) => res.text())
      .then((data) => setMessage(data))
      .catch(() => setMessage('Failed to connect to backend'));

    // Fetch health status
    fetch(`${API_URL}/health`)
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h1 className="text-3xl font-bold text-white mb-6 text-center">
          🚀 Todo App
        </h1>
        
        <div className="space-y-4">
          <div className="bg-slate-700/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Backend Response:</p>
            <p className="text-emerald-400 font-medium">{message}</p>
          </div>

          {health && (
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">Health Status:</p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-emerald-400 font-medium capitalize">{health.status}</span>
              </div>
              <p className="text-slate-500 text-xs mt-1">{health.timestamp}</p>
            </div>
          )}
        </div>

        <p className="text-slate-500 text-center mt-6 text-sm">
          Turborepo • NestJS • React • Vite • Tailwind
        </p>
      </div>
    </div>
  );
}

export default App;

