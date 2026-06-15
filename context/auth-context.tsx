import { getProfile } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Document = {
  id: string;
  name: string;
  type: string;
  uri: string;
  uploadedAt: string;
};

type Profile = {
  id: string;
  full_name: string;
  phone_number: string;
  role: "admin" | "lender" | "borrower";
  role_locked: boolean;
  email?: string;
  mobile?: string;
  secondary_mobile?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  id_proof_type?: string;
  id_proof_url?: string;
  documents?: Document[];
};

type AppUser = Profile & {
  email?: string;
  mobile?: string;
  role: Profile["role"] | null;
  role_locked?: boolean;
  documents: Document[];
};

type AuthContextType = {
  session: Session | null;
  profile: Profile | null;
  user: AppUser | null;
  loading: boolean;
  role: AppUser["role"] | null;
  isProfileComplete: boolean;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<AppUser>) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  profile: null,
  user: null,
  loading: true,
  role: null,
  isProfileComplete: false,
  refreshProfile: async () => {},
  updateProfile: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const buildUser = (currentSession: Session | null, currentProfile: Profile | null): AppUser | null => {
    if (!currentSession && !currentProfile) {
      return null;
    }

    const userId = currentProfile?.id ?? currentSession?.user.id ?? "";
    const phone = currentProfile?.phone_number ?? currentSession?.user.phone ?? "";

    return {
      id: userId,
      full_name: currentProfile?.full_name ?? "",
      phone_number: phone,
      role: currentProfile?.role ?? null,
      role_locked: currentProfile?.role_locked ?? false,
      email: currentProfile?.email ?? currentSession?.user.email ?? "",
      mobile: currentProfile?.mobile ?? phone,
      secondary_mobile: currentProfile?.secondary_mobile ?? "",
      address: currentProfile?.address ?? "",
      city: currentProfile?.city ?? "",
      state: currentProfile?.state ?? "",
      pincode: currentProfile?.pincode ?? "",
      id_proof_type: currentProfile?.id_proof_type ?? "",
      id_proof_url: currentProfile?.id_proof_url ?? "",
      documents: currentProfile?.documents ?? [],
    };
  };

  const refreshProfile = async () => {
    if (session?.user) {
      const p = await getProfile(session.user.id);
      setProfile(p);
    }
  };

  const updateProfile = async (updates: Partial<AppUser>) => {
    if (!session?.user) {
      throw new Error("No active session");
    }

    const currentUser = buildUser(session, profile);
    const nextUser = {
      ...(currentUser ?? {
        id: session.user.id,
        full_name: "",
        phone_number: session.user.phone ?? "",
        role: null,
        role_locked: false,
        documents: [],
      }),
      ...updates,
      id: session.user.id,
      phone_number: updates.phone_number ?? currentUser?.phone_number ?? session.user.phone ?? "",
      documents: updates.documents ?? currentUser?.documents ?? [],
    } as AppUser;

    setProfile({
      id: nextUser.id,
      full_name: nextUser.full_name,
      phone_number: nextUser.phone_number,
      role: (nextUser.role ?? null) as Profile["role"],
      role_locked: Boolean(nextUser.role_locked),
      email: nextUser.email,
      mobile: nextUser.mobile,
      secondary_mobile: nextUser.secondary_mobile,
      address: nextUser.address,
      city: nextUser.city,
      state: nextUser.state,
      pincode: nextUser.pincode,
      id_proof_type: nextUser.id_proof_type,
      id_proof_url: nextUser.id_proof_url,
      documents: nextUser.documents,
    });

    const { error } = await supabase.from("profiles").upsert({
      id: session.user.id,
      full_name: nextUser.full_name ?? "",
      phone_number: nextUser.phone_number ?? session.user.phone ?? "",
      role: nextUser.role,
      role_locked: Boolean(nextUser.role_locked),
      email: nextUser.email ?? session.user.email ?? "",
      mobile: nextUser.mobile ?? session.user.phone ?? "",
      secondary_mobile: nextUser.secondary_mobile ?? "",
      address: nextUser.address ?? "",
      city: nextUser.city ?? "",
      state: nextUser.state ?? "",
      pincode: nextUser.pincode ?? "",
      id_proof_type: nextUser.id_proof_type ?? "",
      id_proof_url: nextUser.id_proof_url ?? "",
      documents: nextUser.documents ?? [],
    });

    if (error) {
      throw error;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  useEffect(() => {
    let isMounted = true;

    const initializeSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!isMounted) {
        return;
      }

      setSession(session);

      if (session?.user) {
        const p = await getProfile(session.user.id);
        if (isMounted) {
          setProfile(p);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    };

    initializeSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        const p = await getProfile(session.user.id);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const user = useMemo(() => buildUser(session, profile), [session, profile]);
  const role = user?.role ?? null;
  const isProfileComplete = Boolean(user?.address && user?.city && user?.state && user?.pincode);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        user,
        loading,
        role,
        isProfileComplete,
        refreshProfile,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
