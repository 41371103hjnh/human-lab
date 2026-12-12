import { createContext, useContext, useEffect } from "react";

export const LeaveGuard = createContext<(active: boolean) => void>(() => {});
export function useLeaveGuard(active: boolean) {
  const register = useContext(LeaveGuard);
  useEffect(() => {
    register(active);
    return () => register(false);
  }, [active, register]);
  return () => register(false);
}
