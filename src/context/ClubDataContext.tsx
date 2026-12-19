"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { ClubDataState } from "@/types/club";
import { DEFAULT_CLUB_DATA } from "@/data/seed";

const STORAGE_KEY = "aws_sbc_nup_data_v1";

interface ClubDataContextValue {
  data: ClubDataState;
  loading: boolean;
  updateData: (updater: (prev: ClubDataState) => ClubDataState) => Promise<void>;
  resetToDefault: () => Promise<void>;
}

const ClubDataContext = createContext<ClubDataContextValue | null>(null);

export function ClubDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ClubDataState>(DEFAULT_CLUB_DATA);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        if (isFirebaseConfigured && db) {
          const snap = await getDoc(doc(db, "site", "clubData"));
          if (snap.exists() && active) {
            setData({ ...DEFAULT_CLUB_DATA, ...(snap.data() as Partial<ClubDataState>) });
            setLoading(false);
            return;
          }
        }
        const local = window.localStorage.getItem(STORAGE_KEY);
        if (local && active) {
          const parsed = JSON.parse(local) as Partial<ClubDataState>;
          setData({ ...DEFAULT_CLUB_DATA, ...parsed });
        }
      } catch {
        // Fall back to seed data silently
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const updateData = useCallback(
    async (updater: (prev: ClubDataState) => ClubDataState) => {
      setData((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
        if (isFirebaseConfigured && db) {
          setDoc(doc(db, "site", "clubData"), next, { merge: true }).catch(() => {
            // Handled by caller or auth state
          });
        }
        return next;
      });
    },
    []
  );

  const resetToDefault = useCallback(async () => {
    setData(DEFAULT_CLUB_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, "site", "clubData"), DEFAULT_CLUB_DATA);
    }
  }, []);

  return (
    <ClubDataContext.Provider value={{ data, loading, updateData, resetToDefault }}>
      {children}
    </ClubDataContext.Provider>
  );
}

export function useClubData() {
  const ctx = useContext(ClubDataContext);
  if (!ctx) {
    throw new Error("useClubData must be used within a ClubDataProvider");
  }
  return ctx;
}
