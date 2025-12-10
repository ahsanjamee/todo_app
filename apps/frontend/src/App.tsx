import { useAuthStore } from "./store/authStore";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function App() {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (isAuthenticated && location.pathname === "/") {
    return <Navigate to="/board" replace />;
  }

  return <Outlet />;
}

export default App;

