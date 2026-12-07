import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getUser, homeFor, isLoggedIn } from "../services/auth";

// role: peran yang boleh membuka halaman ini (default: pengguna biasa)
export default function RequireAuth({ role = "user" }) {
  const location = useLocation();
  if (!isLoggedIn()) {
    return <Navigate to="/masuk" replace state={{ from: { pathname: location.pathname, search: location.search, hash: location.hash } }} />;
  }
  const user = getUser();
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}
