import { addDays, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import clsx from "clsx";
import { JSX } from "react";

type Props = {
    month: Date;
    marked: string[];                 // các ngày có entry: ["2025-08-01", ...]
    onSelect: (isoDate: string) => void;
};

const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarMonth({ month, marked, onSelect }: Props) {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });

    const cells: JSX.Element[] = [];
    let day = start;

    while (day <= end) {
        for (let i = 0; i < 7; i++) {
            const iso = format(day, "yyyy-MM-dd");
            const inMonth = isSameMonth(day, month);
            const today = isSameDay(day, new Date());
            const has = marked.includes(iso);

            cells.push(
                <button
                    key={iso}
                    className={clsx("day", {
                        out: !inMonth,
                        today,
                        marked: has,
                    })}
                    title={iso}
                    onClick={() => onSelect(iso)}
                >
                    {format(day, "d")}
                </button>
            );
            day = addDays(day, 1);
        }
    }

    return (
        <>
            <div className="week-row">
                {WEEK_LABELS.map((w) => <span key={w}>{w}</span>)}
            </div>
            <div className="cal-grid">{cells}</div>
        </>
    );
}
