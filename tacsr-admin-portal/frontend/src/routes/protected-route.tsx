import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store";

export const ProtectedRoute: React.FC = () => {
  const { authenticated } = useAuthStore();
  if (!authenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
};
