import { useEffect, useState } from 'react';
import { getAutomations } from '../api/automations';

/**
 * useAutomations — fetches and caches the automations catalog.
 * Returns { automations, loading, error }
 */
export function useAutomations() {
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getAutomations()
      .then((data) => {
        if (!cancelled) setAutomations(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { automations, loading, error };
}
