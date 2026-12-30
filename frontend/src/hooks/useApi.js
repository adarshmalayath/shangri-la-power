import { useCallback, useEffect, useState } from 'react';
import { apiError } from '../utils/format';

// Runs an API call on mount (and again when `fn` changes – pass a module-level or memoised function) and exposes { data, loading, error, reload }
export default function useApi(fn, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fn());
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }, [fn]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, loading, error, reload };
}
