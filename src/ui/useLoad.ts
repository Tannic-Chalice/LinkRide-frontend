import {useCallback, useEffect, useRef, useState} from 'react';
import {useIsFocused} from '@react-navigation/native';

// Loads data whenever the screen comes to the front, and again every
// `every` milliseconds while it stays there. Keeps the last data on screen if a
// later load fails.
export const useLoad = <T>(load: () => Promise<T>, every?: number) => {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const focused = useIsFocused();
  const latest = useRef(load);
  latest.current = load;
  const run = useRef(0);

  const reload = useCallback(async () => {
    const id = ++run.current;
    try {
      const result = await latest.current();
      if (id === run.current) {
        setData(result);
        setError(undefined);
      }
    } catch (caught) {
      if (id === run.current) {
        setError(caught as Error);
      }
    }
  }, []);

  useEffect(() => {
    if (!focused) {
      return;
    }
    reload();
    const timer = every ? setInterval(reload, every) : undefined;
    const runs = run;
    return () => {
      clearInterval(timer);
      // Ignore an answer that arrives after the screen has gone.
      runs.current++;
    };
  }, [focused, every, reload]);

  const retry = useCallback(() => {
    setError(undefined);
    return reload();
  }, [reload]);

  return {
    data,
    setData,
    error: data === undefined ? error : undefined,
    reload,
    retry,
  };
};
