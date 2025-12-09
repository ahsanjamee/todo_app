import { useAuthStore } from "./store/authStore";
import { Navigate, Outlet } from "react-router-dom";

function App() {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <Outlet />
  );
}

export default App;

