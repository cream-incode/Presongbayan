import { useEffect, useState } from "react";

const KEY = "presyongbayan.budget";

/** Household shopping budget, kept in the browser so both budget views agree. */
export function useBudget(fallback = 2000): [number, (value: number) => void] {
  const [budget, setBudgetState] = useState<number>(fallback);

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    const parsed = Number(stored);
    if (stored !== null && Number.isFinite(parsed)) setBudgetState(parsed);
  }, []);

  const setBudget = (value: number): void => {
    const next = Math.max(0, Math.round((Number(value) || 0) * 100) / 100);
    setBudgetState(next);
    window.localStorage.setItem(KEY, String(next));
  };

  return [budget, setBudget];
}
