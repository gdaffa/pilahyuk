import { createContext, useContext, type ReactNode } from "react";
import { usePilahYuk } from "../hooks/usePilahYuk";

type PilahYukState = ReturnType<typeof usePilahYuk>;
const PilahYukContext = createContext<PilahYukState | null>(null);

export function PilahYukProvider({ children }: { children: ReactNode }) {
  const state = usePilahYuk();
  return (
    <PilahYukContext.Provider value={state}>
      {children}
    </PilahYukContext.Provider>
  );
}

export function usePilahYukContext() {
  const context = useContext(PilahYukContext);
  if (!context)
    throw new Error("usePilahYukContext must be used within PilahYukProvider");
  return context;
}
