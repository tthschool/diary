import { useState } from "react";
import { useAuthStore } from "../auth/useAuthStore";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
    const { login, user, error } = useAuthStore();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const nav = useNavigate();

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        await login(email, password);
        if (useAuthStore.getState().user) nav("/");
    }

    return (
        <div className="min-h-screen grid place-items-center">
            <form
                onSubmit={handleLogin}
                className="p-6 rounded-xl shadow max-w-sm w-full space-y-4"
            >
                <h1 className="text-xl font-bold">Đăng nhập</h1>
                <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="border w-full p-2 rounded"
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu"
                    className="border w-full p-2 rounded"
                />
                <button type="submit" className="w-full py-2 bg-blue-500 text-white rounded">
                    Đăng nhập
                </button>
                {error && <p className="text-red-600">{error}</p>}
                <p className="text-sm">
                    Chưa có tài khoản?{" "}
                    <Link to="/signup" className="underline">
                        Tạo tài khoản
                    </Link>
                </p>
            </form>
        </div>
    );
}
