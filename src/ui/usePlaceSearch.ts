import {useEffect, useRef, useState} from 'react';

import {Place, searchPlaces} from '../services/places';

// Looks an address up shortly after the typing stops.
export const usePlaceSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>();
  const [error, setError] = useState('');
  const latest = useRef(0);

  useEffect(() => {
    const id = ++latest.current;
    setError('');
    if (query.trim().length < 3) {
      setResults(undefined);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const places = await searchPlaces(query.trim());
        if (id === latest.current) {
          setResults(places);
          setError(places.length ? '' : 'Nothing found. Try adding the area.');
        }
      } catch (caught) {
        if (id === latest.current) {
          setResults([]);
          setError((caught as Error).message);
        }
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);

  return {query, setQuery, results, error};
};
