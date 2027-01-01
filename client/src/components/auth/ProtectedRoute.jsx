import { Navigate, useLocation } from "react-router-dom";
import { HOME_BY_ROLE } from "../../utils/roles";
import useAuth from "../../hooks/useAuth";
import LoadingSpinner from "../common/LoadingSpinner";

export default function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingSpinner fullPage label="Checking your session..." />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.accountType)) return <Navigate to={HOME_BY_ROLE[user.accountType]} replace />;

  return children;
}
