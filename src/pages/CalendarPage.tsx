import { useState, useEffect } from "react";
import { format, addMonths } from "date-fns";
import CalendarMonth from "../components/CalendarMonth";
import { useNavigate } from "react-router-dom";
import { useThemeStore } from "../store/theme";
import { listMonth } from "../drivers/cloud/firebaseStore";
import { useAuthStore } from "../auth/useAuthStore";

export default function CalendarPage() {
    const logout = useAuthStore((s) => s.logout)
    //nếu chưa đăng nhập thì chuyển sang trang login
    const [cur, setCur] = useState(new Date());
    const [marked, setMarked] = useState<string[]>([]);
    const nav = useNavigate();
    const { theme, toggle } = useThemeStore();

    const yyyyMM = format(cur, "yyyyMM");
    useEffect(() => {
        async function fetchMarked() {
            const days = await listMonth(yyyyMM);
            setMarked(days);
        }
        fetchMarked();
    }, [yyyyMM]);

    return (
        <div className="app">
            <section className="calendar-card">
                <header className="flex items-center">
                    <button className="btn btn-icon" onClick={() => setCur(addMonths(cur, -1))}>‹</button>
                    <h2 className="cal-title">{format(cur, "MMMM yyyy")}</h2>
                    <button className="btn btn-icon" onClick={() => setCur(addMonths(cur, 1))}>›</button>
                    {/* đẩy các nút còn lại sang phải */}
                    <div className="flex-spacer" />

                    <button className="btn" onClick={() => setCur(new Date())}>Hôm nay</button>
                    <button className="btn" onClick={toggle} title="Dark / Light">
                        {theme === "dark" ? "☀️ light" : "🌙 dark"}
                    </button>

                    {/* nút logout ở góc phải */}
                    <button className="btn btn-danger" onClick={logout}>Log out</button>
                </header>
                <CalendarMonth
                    month={cur}
                    marked={marked}
                    onSelect={(iso) => nav(`/day/${iso}`)}
                />
                <div className="legend">
                    <div><span className="dot dot-marked"></span> Có entry</div>
                    <div><span className="dot dot-today"></span> Hôm nay</div>
                </div>
            </section>
        </div>
    );
}



