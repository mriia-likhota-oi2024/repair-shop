import { useCallback, useEffect, useState } from 'react';

/**
 * Завантаження даних з API зі станами loading / error / data.
 * Повертає також reload() для повторного запиту після змін.
 */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const reload = useCallback(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    run()
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }));
    return () => { alive = false; };
  }, [run]);

  useEffect(() => reload(), [reload]);

  return { ...state, reload };
}
