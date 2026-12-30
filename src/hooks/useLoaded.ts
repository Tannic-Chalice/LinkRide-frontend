import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';

// Returns the result of a service call, or null until it is ready. It loads
// again whenever the screen comes back into view, so saved changes show up.
// `load` must be a stable function, such as one exported by a service.
export default function useLoaded<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      load().then(result => {
        if (active) {
          setData(result);
        }
      });
      return () => {
        active = false;
      };
    }, [load]),
  );

  return data;
}
