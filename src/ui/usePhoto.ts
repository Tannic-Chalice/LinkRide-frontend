import {useEffect, useSyncExternalStore} from 'react';

import {loadPhoto} from '../services/photos';
import {photoLink, watchPhotos} from '../state/photoLinks';

// The link to someone's photo, or null. Changes when the photo does.
export const usePhoto = (userId?: string) => {
  const url = useSyncExternalStore(watchPhotos, () =>
    userId ? photoLink(userId) : null,
  );
  useEffect(() => {
    if (userId) {
      loadPhoto(userId);
    }
  }, [userId]);
  return url;
};
