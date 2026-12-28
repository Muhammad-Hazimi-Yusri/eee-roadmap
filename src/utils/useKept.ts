import { useCallback, useEffect, useState } from 'react';

/** Like useState, for what someone types in a tool: it is still there after a reload or a closed tab. */
export function useKept<T>(name: string, initial: T): [T, (value: T) => void] {
  const key = `eee-tool:${name}`;
  const [value, setValue] = useState(initial);

  // Read after the first render: the page was built without this browser's storage
  useEffect(() => {
    try {
      const kept = localStorage.getItem(key);
      if (kept !== null) setValue(JSON.parse(kept) as T);
    } catch { /* blocked or unreadable: start from the example */ }
  }, [key]);

  const keep = useCallback((next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch { /* full or blocked: the text is still on the page */ }
  }, [key]);

  return [value, keep];
}
