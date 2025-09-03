import { useAuthStore } from "../auth/useAuthStore";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function RequireAuth() {
    const { user, loading } = useAuthStore();
    const location = useLocation();

    if (loading) {
        return <div className="p-6">Đang kiểm tra đăng nhập…</div>;
    }

    // Nếu chưa login → chuyển về /login, đồng thời lưu location để login xong quay lại
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Nếu login rồi → render các route con
    return <Outlet />;
}
