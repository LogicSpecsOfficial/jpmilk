import { useEffect, useState } from "react";

export function useSessionString(key: string, initial: string): [string, (value: string) => void] {
  const [value, setValue] = useState(() => {
    try {
      return sessionStorage.getItem(key) ?? initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* Search still works for this visit. */
    }
  }, [key, value]);

  return [value, setValue];
}
