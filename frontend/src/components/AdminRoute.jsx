import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import LoadingScreen from "./LoadingScreen";

export default function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login?mode=admin" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

