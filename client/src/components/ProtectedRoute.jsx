import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../authContext";

export default function ProtectedRoute({ roles }) {
	const { user, loading } = useAuth();
	if (loading) return null;
	if (!user) return <Navigate to="/login" replace />;
	if (roles && roles.length && !roles.includes(user.role)) {
		return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
	}
	return <Outlet />;
}


