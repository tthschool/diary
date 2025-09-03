// src/auth/useAuthStore.ts
import { create } from "zustand";
import {
    User,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    setPersistence,
    browserSessionPersistence,
} from "firebase/auth";
import { auth } from "../lib/firebase";
// Nếu bạn có Firestore để lưu hồ sơ nhẹ của user, hãy bật 2 dòng dưới và khởi tạo db tại src/lib/firestore.ts
// import { db } from "@/lib/firestore";
// import { doc, setDoc } from "firebase/firestore";

const googleProvider = new GoogleAuthProvider();

type AuthState = {
    user: User | null;
    loading: boolean;
    error?: string;

    // actions
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string, displayName?: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
    clearError: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => {
    // trạng thái ban đầu
    set({ user: null, loading: true, error: undefined });

    // 1) Giữ phiên tới khi đóng tab (session)
    setPersistence(auth, browserSessionPersistence).catch((e) => {
        console.warn("Auth persistence setup failed:", e);
    });

    // 2) Lấy kết quả nếu lần trước đã signInWithRedirect
    (async () => {
        try {
            const res = await getRedirectResult(auth);
            if (res?.user) set({ user: res.user });
        } catch (e: any) {
            set({ error: e?.message ?? "Google redirect failed" });
        }
    })();

    // 3) Lắng nghe thay đổi đăng nhập
    onAuthStateChanged(auth, (user) => set({ user, loading: false }));

    const login = async (email: string, password: string) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
            set({ error: undefined });
        } catch (e: any) {
            set({ error: e?.message ?? "Login failed" });
        }
    };

    const signup = async (email: string, password: string, displayName?: string) => {
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            if (displayName) {
                await updateProfile(cred.user, { displayName });
            }

            // (Tuỳ chọn) Tạo hồ sơ nhẹ trong Firestore của bạn
            // try {
            //   await setDoc(doc(db, "users", cred.user.uid), {
            //     email: cred.user.email,
            //     displayName: cred.user.displayName ?? displayName ?? "",
            //     createdAt: Date.now(),
            //   });
            // } catch (e) {
            //   console.warn("Save profile skipped/failed:", e);
            // }

            set({ error: undefined, user: cred.user });
        } catch (e: any) {
            set({ error: e?.message ?? "Signup failed" });
        }
    };

    const loginWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            set({ error: undefined });
        } catch (e: any) {
            // Nếu popup bị chặn, fallback sang redirect
            if (e?.code === "auth/popup-blocked" || e?.message?.includes("popup")) {
                try {
                    await signInWithRedirect(auth, googleProvider);
                    return;
                } catch (r: any) {
                    set({ error: r?.message ?? "Google redirect failed" });
                    return;
                }
            }
            set({ error: e?.message ?? "Google sign-in failed" });
        }
    };

    const logout = async () => {
        try {
            await signOut(auth)
            set({ error: undefined, user: null });
        } catch (e: any) {
            set({ error: e?.message ?? "Logout failed" });
        }
    };

    const clearError = () => set({ error: undefined });

    return {
        user: null,
        loading: true,
        error: undefined,
        login,
        signup,
        loginWithGoogle,
        logout,
        clearError,
    };
});
