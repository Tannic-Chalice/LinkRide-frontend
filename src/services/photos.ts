import {isFresh, photoKeeper, setPhotoLink} from '../state/photoLinks';
import {ApiError, request} from './api';

type Link = {url: string};

const asking = new Set<string>();

// Fetches the link to someone's photo, if it is not already known. Anyone the
// server will not show it for looks the same as someone without one.
export const loadPhoto = async (userId: string) => {
  if (isFresh(userId) || asking.has(userId)) {
    return;
  }
  asking.add(userId);
  const keep = photoKeeper(userId);
  try {
    keep((await request<Link>(`/users/${userId}/photo`)).url);
  } catch (error) {
    // Anything else, such as no signal, is worth asking about again.
    if (error instanceof ApiError && error.status === 404) {
      keep(null);
    }
  } finally {
    asking.delete(userId);
  }
};

export const uploadPhoto = async (
  userId: string,
  picture: {path: string; mime: string},
) => {
  const form = new FormData();
  // React Native reads the file from its path when sending.
  form.append('file', {
    uri: picture.path,
    type: picture.mime,
    name: 'photo.jpg',
  } as unknown as Blob);
  const {url} = await request<Link>('/account/photo', {
    method: 'PUT',
    body: form,
  });
  setPhotoLink(userId, url);
};

export const removePhoto = async (userId: string) => {
  await request<void>('/account/photo', {method: 'DELETE'});
  setPhotoLink(userId, null);
};
