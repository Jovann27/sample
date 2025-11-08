import { Navigate } from "react-router-dom";
import { useMainContext } from "../mainContext";

const ProtectedRoute = ({ children, role }) => {
  const { user, admin, tokenType, isAuthorized } = useMainContext();

  if (role === "user" && (!user || tokenType !== "user" || !isAuthorized)) {
    return <Navigate to="/login" replace />;
  }

  if (role === "admin" && (!admin || tokenType !== "admin" || !isAuthorized)) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
