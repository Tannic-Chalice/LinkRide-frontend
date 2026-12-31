import {useCallback, useEffect, useRef, useState} from 'react';
import {useIsFocused} from '@react-navigation/native';

import {keeper, recall} from '../services/cache';

// Loads data whenever the screen comes to the front, and again every
// `every` milliseconds while it stays there. Keeps the last data on screen if a
// later load fails. With a `key`, the last data is also shown the next time the
// screen is opened, until the new answer is in. Leave it out where acting on old
// data would be wrong, such as following a booking.
export const useLoad = <T>(
  load: () => Promise<T>,
  every?: number,
  key?: string,
) => {
  const [data, setData] = useState<T | undefined>(() =>
    key ? recall<T>(key) : undefined,
  );
  // True once this screen has had an answer of its own.
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState<Error>();
  const focused = useIsFocused();
  const latest = useRef(load);
  latest.current = load;
  const run = useRef(0);

  const reload = useCallback(async () => {
    const id = ++run.current;
    const keep = key ? keeper(key) : undefined;
    try {
      const result = await latest.current();
      if (id === run.current) {
        setData(result);
        setFresh(true);
        setError(undefined);
        keep?.(result);
      }
    } catch (caught) {
      if (id === run.current) {
        setError(caught as Error);
      }
    }
  }, [key]);

  // Changes the data on screen, and what is shown next time.
  const change = useCallback(
    (next: T) => {
      setData(next);
      if (key) {
        keeper(key)(next);
      }
    },
    [key],
  );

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
    fresh,
    setData: change,
    error: data === undefined ? error : undefined,
    reload,
    retry,
  };
};
