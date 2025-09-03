import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
// ⬇️ DÙNG FIREBASE DRIVER (sửa đường dẫn alias '@/..' nếu bạn chưa cấu hình)
import { getEntry as getCloudEntry, setEntry as setCloudEntry, removeEntry } from "../drivers/cloud/firebaseStore";
import { debounce } from "../utils/debounce";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const EMOJIS = [
    "😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😎", "🤗", "🤔",
    "😴", "😇", "🥲", "😅", "😭", "🤩", "🤤", "😤", "😡", "🤯",
    "👍", "👎", "👏", "🙏", "💪", "🔥", "✨", "💡", "✅", "❌",
    "🍀", "🍕", "🍔", "☕️", "🍺", "🍷", "🌞", "⛅️", "🌧️", "🌈"
];

export default function DayPage() {
    const { date = "" } = useParams();
    const nav = useNavigate();

    const [text, setText] = useState("");
    const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
    const [lastUpdated, setLastUpdated] = useState<number | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    // Emoji popover
    const [showEmoji, setShowEmoji] = useState(false);
    const emojiBtnRef = useRef<HTMLButtonElement | null>(null);
    const emojiPopRef = useRef<HTMLDivElement | null>(null);

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    // ===== Load từ Firebase khi đổi ngày =====
    useEffect(() => {
        if (!date) return;
        (async () => {
            // entry trả về dạng {date: '2025-08-28', lastUpdated: 1756383275021, content: 'asdasdasd', month: '202508'}
            const entry = await getCloudEntry(date);
            console.log(entry?.date);

            setText(entry?.content ?? "");
            setLastUpdated(entry?.lastUpdated ?? null);
            setStatus("idle");
        })();
    }, [date]);

    // ===== Auto-save debounce 600ms =====
    const autoSave = useMemo(
        () =>
            debounce(async (val: string) => {

                const saved = await setCloudEntry(date, val);
                setLastUpdated(saved.lastUpdated);
                setStatus("saved");
                setTimeout(() => setStatus("idle"), 800);
            }, 600),
        [date]
    );

    const onChange = (val: string) => {
        setText(val);
        setStatus("saving");
        autoSave(val);
    };

    // ===== Helpers chèn/wrap tại vị trí con trỏ =====
    const insertAt = (snippet: string) => {
        const el = textareaRef.current;
        if (!el) {
            onChange(text + snippet);
            return;
        }
        const start = el.selectionStart ?? text.length;
        const end = el.selectionEnd ?? text.length;
        const next = text.slice(0, start) + snippet + text.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
            const pos = start + snippet.length;
            el.selectionStart = el.selectionEnd = pos;
            el.focus();
        });
    };

    const wrapSelection = (left: string, right = left, placeholder = "") => {
        const el = textareaRef.current;
        if (!el) return insertAt(left + placeholder + right);
        const start = el.selectionStart ?? text.length;
        const end = el.selectionEnd ?? text.length;
        const selected = text.slice(start, end);

        if (selected.length) {
            const next = text.slice(0, start) + left + selected + right + text.slice(end);
            onChange(next);
            requestAnimationFrame(() => {
                el.selectionStart = start + left.length;
                el.selectionEnd = start + left.length + selected.length;
                el.focus();
            });
        } else {
            const content = left + placeholder + right;
            const next = text.slice(0, start) + content + text.slice(end);
            onChange(next);
            requestAnimationFrame(() => {
                const pos = start + left.length + placeholder.length;
                el.selectionStart = el.selectionEnd = pos;
                el.focus();
            });
        }
    };

    const insertBold = () => wrapSelection("**", "**", "bold");
    const insertItalic = () => wrapSelection("*", "*", "italic");
    const insertBullet = () => {
        const el = textareaRef.current;
        if (!el) return insertAt("\n- ");
        const s = el.selectionStart ?? 0;
        const lineStart = text.lastIndexOf("\n", s - 1) + 1;
        const prefix = s === lineStart ? "- " : "\n- ";
        insertAt(prefix + "item");
    };
    const insertTimestamp = () => insertAt(new Date().toLocaleString());
    const insertEmoji = (e: string) => insertAt(e);

    // Đóng emoji popover khi click ra ngoài / nhấn Esc
    useEffect(() => {
        if (!showEmoji) return;
        const onDocClick = (ev: MouseEvent) => {
            const t = ev.target as Node;
            if (emojiPopRef.current?.contains(t)) return;
            if (emojiBtnRef.current?.contains(t)) return;
            setShowEmoji(false);
        };
        const onEsc = (ev: KeyboardEvent) => { if (ev.key === "Escape") setShowEmoji(false); };
        document.addEventListener("mousedown", onDocClick);
        document.addEventListener("keydown", onEsc);
        return () => {
            document.removeEventListener("mousedown", onDocClick);
            document.removeEventListener("keydown", onEsc);
        };
    }, [showEmoji]);

    return (
        <div className="app">
            <section className="calendar-card" style={{ width: "min(900px, 96vw)", position: "relative" }}>
                <header className="cal-header">
                    <button className="btn" onClick={() => nav("/")}>← Calendar</button>
                    <h2 className="cal-title">{date}</h2>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn" onClick={() => setShowPreview(true)}>👁 Xem trước</button>
                        <button
                            className="btn"
                            onClick={async () => {
                                setStatus("saving");
                                const saved = await setCloudEntry(date, text);
                                setLastUpdated(saved.lastUpdated);
                                setStatus("saved");
                                setTimeout(() => setStatus("idle"), 800);
                            }}
                        >
                            Save
                        </button>
                    </div>
                </header>

                {/* Toolbar */}
                <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap", position: "relative" }}>
                    <button className="btn" onClick={insertBold}>B</button>
                    <button className="btn" onClick={insertItalic}>I</button>
                    <button className="btn" onClick={insertBullet}>• List</button>

                    {/* Emoji button + popover */}
                    <div style={{ position: "relative" }}>
                        <button
                            ref={emojiBtnRef}
                            className="btn"
                            onClick={() => setShowEmoji(v => !v)}
                            title="Emoji"
                        >
                            😊
                        </button>
                        {showEmoji && (
                            <div
                                ref={emojiPopRef}
                                style={{
                                    position: "absolute",
                                    zIndex: 40,
                                    top: "110%",
                                    left: 0,
                                    width: 280,
                                    maxHeight: 220,
                                    overflow: "auto",
                                    background: "var(--panel)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 12,
                                    padding: 10,
                                    boxShadow: "var(--shadow)",
                                    display: "grid",
                                    gridTemplateColumns: "repeat(8, 1fr)",
                                    gap: 6
                                }}
                            >
                                {EMOJIS.map((e) => (
                                    <button
                                        key={e}
                                        className="btn"
                                        style={{ padding: 6, fontSize: 18, lineHeight: 1, textAlign: "center" }}
                                        onClick={() => { insertEmoji(e); setShowEmoji(false); }}
                                        title={e}
                                    >
                                        {e}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button className="btn" onClick={insertTimestamp}>📅</button>
                </div>

                {/* Textarea (chỉ màn viết) */}
                <textarea
                    ref={textareaRef}
                    style={{
                        width: "100%",
                        minHeight: "62vh",
                        padding: "14px 16px",
                        borderRadius: 14,
                        background: "var(--cell)",
                        color: "var(--fg)",
                        border: "1px solid var(--border)",
                        outline: "none",
                        lineHeight: 1.6,
                        fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial",
                        resize: "none",
                    }}
                    value={text}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Start writing your diary entry here..."
                />

                {/* Trạng thái lưu */}
                <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12 }}>
                    {status === "saving" && "Saving..."}
                    {status === "saved" && "Saved ✓"}
                    {lastUpdated && status === "idle" ? `Last updated: ${new Date(lastUpdated).toLocaleString()}` : ""}
                </div>
            </section>

            {/* Preview modal (chỉ hiện khi bấm) */}
            {showPreview && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 50
                    }}
                    onClick={() => setShowPreview(false)}
                >
                    <div
                        style={{
                            width: "min(800px, 90vw)",
                            maxHeight: "80vh",
                            overflow: "auto",
                            background: "var(--panel)",
                            color: "var(--fg)",
                            padding: 20,
                            borderRadius: 16,
                            boxShadow: "var(--shadow)"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 style={{ marginTop: 0 }}>Xem trước</h3>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {text || "_(Không có nội dung)_"}
                        </ReactMarkdown>
                        <div style={{ textAlign: "right", marginTop: 12 }}>
                            <button className="btn" onClick={() => setShowPreview(false)}>Đóng</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
