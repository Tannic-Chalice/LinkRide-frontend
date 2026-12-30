import {useEffect, useState} from 'react';

import {getAuthData} from '../services/storage';

// The logged-in user's name, or '' until it has loaded.
export default function useUserName() {
  const [name, setName] = useState('');

  useEffect(() => {
    let mounted = true;
    getAuthData().then(data => {
      if (mounted) {
        setName(data?.user?.name ?? '');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return name;
}
