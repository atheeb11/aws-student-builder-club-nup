"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { INITIAL_ENTERPRISE_STATE } from "@/data/committeeSeed";
import {
  AuditLogEntry,
  CommitteeAccount,
  DashboardModule,
  EnterpriseState,
  NotificationItem,
  PermissionAction,
} from "@/types/enterprise";

const ENTERPRISE_STORAGE_KEY = "aws_sbc_enterprise_v1";
const SESSION_ACCOUNT_KEY = "aws_sbc_active_account_id";
const THEME_STORAGE_KEY = "aws_sbc_dash_theme";

const storeListeners = new Set<() => void>();
function subscribeStore(cb: () => void) {
  storeListeners.add(cb);
  return () => {
    storeListeners.delete(cb);
  };
}
function notifyStore() {
  storeListeners.forEach((l) => l());
}

function getSessionSnapshot(): string | null {
  return window.localStorage.getItem(SESSION_ACCOUNT_KEY);
}
function getThemeSnapshot(): boolean {
  return window.localStorage.getItem(THEME_STORAGE_KEY) !== "light";
}

interface EnterpriseContextValue {
  state: EnterpriseState;
  loading: boolean;
  activeAccount: CommitteeAccount | null;
  setActiveAccountById: (id: string | null) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  hasPermission: (module: DashboardModule, action?: PermissionAction) => boolean;
  updateState: (updater: (prev: EnterpriseState) => EnterpriseState) => void;
  logAudit: (action: string, target: string, details?: string) => void;
  pushNotification: (
    recipientId: string,
    title: string,
    message: string,
    category: NotificationItem["category"]
  ) => void;
}

const EnterpriseContext = createContext<EnterpriseContextValue | null>(null);

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function hashSecret(secret: string): Promise<string> {
  const data = new TextEncoder().encode(secret);
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function formatJakartaDate(iso?: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function loadInitialLocalState(): EnterpriseState {
  if (typeof window === "undefined") return INITIAL_ENTERPRISE_STATE;
  try {
    const local = window.localStorage.getItem(ENTERPRISE_STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local) as Partial<EnterpriseState>;
      return {
        ...INITIAL_ENTERPRISE_STATE,
        ...parsed,
        committee:
          parsed.committee && parsed.committee.length > 0
            ? parsed.committee
            : INITIAL_ENTERPRISE_STATE.committee,
      };
    }
  } catch {
    // ignore
  }
  return INITIAL_ENTERPRISE_STATE;
}

export function EnterpriseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<EnterpriseState>(loadInitialLocalState);
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(isFirebaseConfigured && db)
  );

  const activeAccountId = useSyncExternalStore(
    subscribeStore,
    getSessionSnapshot,
    () => null
  );
  const darkMode = useSyncExternalStore(
    subscribeStore,
    getThemeSnapshot,
    () => true
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      doc(db, "enterprise", "clubState"),
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data() as Partial<EnterpriseState>;
          setState({
            ...INITIAL_ENTERPRISE_STATE,
            ...remote,
            committee:
              remote.committee && remote.committee.length > 0
                ? remote.committee
                : INITIAL_ENTERPRISE_STATE.committee,
          });
        }
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const setActiveAccountById = useCallback((id: string | null) => {
    if (id) {
      window.localStorage.setItem(SESSION_ACCOUNT_KEY, id);
    } else {
      window.localStorage.removeItem(SESSION_ACCOUNT_KEY);
    }
    notifyStore();
  }, []);

  const toggleDarkMode = useCallback(() => {
    const next = !getThemeSnapshot();
    window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    notifyStore();
  }, []);

  const updateState = useCallback(
    (updater: (prev: EnterpriseState) => EnterpriseState) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(
            ENTERPRISE_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // ignore
        }
        if (isFirebaseConfigured && db) {
          setDoc(doc(db, "enterprise", "clubState"), next, { merge: true }).catch(
            () => {
              // handled by Firestore rules if unauthorized
            }
          );
        }
        return next;
      });
    },
    []
  );

  const activeAccount =
    state.committee.find((c) => c.id === activeAccountId) || null;

  const hasPermission = useCallback(
    (module: DashboardModule, action: PermissionAction = "view"): boolean => {
      if (!activeAccount) return false;
      if (
        activeAccount.status === "suspended" ||
        activeAccount.status === "archived"
      ) {
        return false;
      }
      if (activeAccount.accessLevel === "super_admin") return true;
      const modulePerms = activeAccount.permissions[module];
      return Boolean(modulePerms && modulePerms.includes(action));
    },
    [activeAccount]
  );

  const logAudit = useCallback(
    (action: string, target: string, details?: string) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}`,
        actorId: activeAccount?.id || "SYSTEM",
        actorName: activeAccount?.fullName || "System",
        action,
        target,
        details,
        timestamp: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        auditLogs: [entry, ...prev.auditLogs].slice(0, 200),
      }));
    },
    [activeAccount, updateState]
  );

  const pushNotification = useCallback(
    (
      recipientId: string,
      title: string,
      message: string,
      category: NotificationItem["category"]
    ) => {
      const item: NotificationItem = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipientId,
        title,
        message,
        category,
        read: false,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications].slice(0, 100),
      }));
    },
    [updateState]
  );

  return (
    <EnterpriseContext.Provider
      value={{
        state,
        loading,
        activeAccount,
        setActiveAccountById,
        darkMode,
        toggleDarkMode,
        hasPermission,
        updateState,
        logAudit,
        pushNotification,
      }}
    >
      {children}
    </EnterpriseContext.Provider>
  );
}

export function useEnterprise() {
  const ctx = useContext(EnterpriseContext);
  if (!ctx) {
    throw new Error("useEnterprise must be used within an EnterpriseProvider");
  }
  return ctx;
}
