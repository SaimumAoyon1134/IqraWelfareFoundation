import { createContext, useMemo, type ReactNode } from "react";
import { useAppReady } from "@/hooks/useAppReady";

export interface AppContextValue {
  /** False while the splash screen is showing. Hero animations wait for this. */
  ready: boolean;
}
export const AppContext = createContext<AppContextValue>({ ready: false });

export function AppProvider({ children }: { children: ReactNode }) {
  const ready = useAppReady();
  const value = useMemo(() => ({ ready }), [ready]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
