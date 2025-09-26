import React, { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { User } from "../types/User";

interface AdminRouteProps {
  user: User | null;
  children: ReactNode;
}

const AdminRoute = ({ user, children }: AdminRouteProps): React.ReactElement => {
  if (!user) return <Navigate to="/" />;
  if (!(user.role==="ADMIN")) return <Navigate to="/admin" />; 
  return <>{children}</>;
};

export default AdminRoute;
