import { Navigate, Outlet } from "react-router-dom";
import { getUser, homeFor, isLoggedIn } from "../services/auth";

export default function GuestOnly() {
  if (isLoggedIn()) return <Navigate to={homeFor(getUser())} replace />;
  return <Outlet />;
}
