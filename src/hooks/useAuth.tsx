import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updatePassword
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";
import { UserProfile } from "../types";
import toast from "react-hot-toast";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile>;
  registerWithEmail: (fullName: string, email: string, phone: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<UserProfile>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  updateProfileInfo: (fullName: string, phone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrCreateProfile = async (user: User, fallbackName?: string, fallbackPhone?: string): Promise<UserProfile> => {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      if (data.isLocked) {
        await signOut(auth);
        throw new Error("Tài khoản của bạn đã bị quản trị viên khóa.");
      }
      return data;
    }

    const newProfile: UserProfile = {
      uid: user.uid,
      fullName: fallbackName || user.displayName || "Khách hàng",
      email: user.email || "",
      phone: fallbackPhone || "",
      role: "customer",
      isLocked: false,
      createdAt: new Date().toISOString()
    };
    await setDoc(ref, newProfile);
    return newProfile;
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const prof = await fetchOrCreateProfile(user);
          setFirebaseUser(user);
          setProfile(prof);
        } catch (err: unknown) {
          toast.error((err as Error).message || "Không thể tải thông tin tài khoản.");
          setFirebaseUser(null);
          setProfile(null);
        }
      } else {
        setFirebaseUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const prof = await fetchOrCreateProfile(cred.user);
    setProfile(prof);
    return prof;
  };

  const registerWithEmail = async (fullName: string, email: string, phone: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const prof = await fetchOrCreateProfile(cred.user, fullName.trim(), phone.trim());
    setProfile(prof);
  };

  const loginWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const prof = await fetchOrCreateProfile(cred.user);
    setProfile(prof);
    return prof;
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setFirebaseUser(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const changePassword = async (newPassword: string) => {
    if (!auth.currentUser) throw new Error("Bạn chưa đăng nhập.");
    await updatePassword(auth.currentUser, newPassword);
  };

  const updateProfileInfo = async (fullName: string, phone: string) => {
    if (!profile) throw new Error("Bạn chưa đăng nhập.");
    await updateDoc(doc(db, "users", profile.uid), {
      fullName: fullName.trim(),
      phone: phone.trim()
    });
    setProfile({ ...profile, fullName: fullName.trim(), phone: phone.trim() });
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        isAdmin: profile?.role === "admin",
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
        changePassword,
        updateProfileInfo
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải dùng bên trong AuthProvider");
  return ctx;
};