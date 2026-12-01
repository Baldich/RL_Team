import { useEffect, useState } from 'react';

export function useLibraryList<T>(load: () => Promise<T[]>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load().then(
      (result) => {
        if (active) setItems(result);
      },
      () => {
        if (active) setFailed(true);
      }
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  function retry() {
    setFailed(false);
    setAttempt((current) => current + 1);
  }

  return { items, setItems, failed, retry };
}
