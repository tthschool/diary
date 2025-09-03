import { useState } from "react";
import { useAuthStore } from "../auth/useAuthStore";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
    const { signup, user, error } = useAuthStore();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const nav = useNavigate();

    async function handleSignup(e: React.FormEvent) {
        e.preventDefault();
        await signup(email, password);
        if (useAuthStore.getState().user) nav("/calendar");
    }

    return (
        <div className="min-h-screen grid place-items-center">
            <form
                onSubmit={handleSignup}
                className="p-6 rounded-xl shadow max-w-sm w-full space-y-4"
            >
                <h1 className="text-xl font-bold">Tạo tài khoản</h1>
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
                <button type="submit" className="w-full py-2 bg-green-600 text-white rounded">
                    Đăng ký
                </button>
                {error && <p className="text-red-600">{error}</p>}
                <p className="text-sm">
                    Đã có tài khoản?{" "}
                    <Link to="/login" className="text-blue-600 underline">
                        Đăng nhập
                    </Link>
                </p>
            </form>
        </div>
    );
}
