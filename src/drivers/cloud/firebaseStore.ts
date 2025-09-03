import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    where,
} from "firebase/firestore";
import { db, ensureSignedIn } from "../../lib/firebase";

export type DiaryEntry = {
    date: string; // YYYY-MM-DD
    content: string; // If V2 E2E, store cipher instead
    lastUpdated: number; // Date.now()
    month: string; // YYYYMM for quick month listing
    // V2 E2E fields optional: iv, salt
};


function monthFromDate(date: string) {
    // "2025-08-28" -> "202508"
    return date.slice(0, 4) + date.slice(5, 7);
}

export async function getEntry(date: string) {


    const user = await ensureSignedIn();
    const ref = doc(db, "users", user.uid, "entries", date);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() as DiaryEntry : null;
}

export async function setEntry(date: string, content: string) {
    const user = await ensureSignedIn();
    const now = Date.now();
    const entry = {
        date,
        content,
        lastUpdated: now,
        month: date.slice(0, 4) + date.slice(5, 7),
    };
    const ref = doc(db, "users", user.uid, "entries", date);
    await setDoc(ref, entry, { merge: true });
    return entry;
}

export async function listMonth(yyyyMM: string): Promise<string[]> {
    const user = await ensureSignedIn();
    const col = collection(db, "users", user.uid, "entries");
    const q = query(col, where("month", "==", yyyyMM));
    const snaps = await getDocs(q);
    return snaps.docs.map((d) => d.id); // each doc id is the date (YYYY-MM-DD)
}


export async function removeEntry(date: string) {
    const user = await ensureSignedIn();
    const ref = doc(db, "users", user.uid, "entries", date);
    await deleteDoc(ref);
}

