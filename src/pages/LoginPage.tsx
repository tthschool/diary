import { useState } from "react";
import { useAuthStore } from "../store/auth";
export default function LoginPage() {
    const { hasPassword, setPasswordHash, verify } = useAuthStore();
    const [pw, setPw] = useState("");
    const [pw2, setPw2] = useState("");
    const [err, setErr] = useState("");

    async function onSetPass(e: React.FormEvent) {
        e.preventDefault();
        if (!pw || pw !== pw2) return setErr("Mật khẩu không khớp.");
        await setPasswordHash(pw);
        setErr("Đã đặt mật khẩu, hãy đăng nhập.");
        setPw(""); setPw2("");
    }

    async function onLogin(e: React.FormEvent) {
        e.preventDefault();
        const ok = await verify(pw);
        if (!ok) setErr("Sai mật khẩu.");
    }

    return (
        <div style={{ maxWidth: 360, margin: "48px auto" }}>
            <h1>Diary</h1>
            {!hasPassword ? (
                <form onSubmit={onSetPass}>
                    <h2>Đặt mật khẩu</h2>
                    <input placeholder="Mật khẩu" type="password" value={pw} onChange={e => setPw(e.target.value)} />
                    <input placeholder="Xác nhận" type="password" value={pw2} onChange={e => setPw2(e.target.value)} />
                    <button type="submit">Lưu</button>
                    {err && <p style={{ color: "red" }}>{err}</p>}
                </form>
            ) : (
                <form onSubmit={onLogin}>
                    <h2>Đăng nhập</h2>
                    <input placeholder="Mật khẩu" type="password" value={pw} onChange={e => setPw(e.target.value)} />
                    <button type="submit">Vào lịch</button>
                    {err && <p style={{ color: "red" }}>{err}</p>}
                </form>
            )}
        </div>
    );
}
