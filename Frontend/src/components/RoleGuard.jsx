import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { homeFor } from "../roles.js";

export default function RoleGuard({ allow, children }) {
  const { user } = useAuth();
  return allow.includes(user.role) ? children : <Navigate to={homeFor(user.role)} replace />;
}
