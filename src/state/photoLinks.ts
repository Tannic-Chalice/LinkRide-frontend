// Who has which photo, as far as the app has asked. Kept in memory only: the
// links stop working after an hour.

// A little under the hour, so that a link is replaced before it runs out.
const LINK_MS = 50 * 60 * 1000;
// Someone without a photo may add one.
const NONE_MS = 60 * 1000;
// A link that fails straight after it was fetched would only fail again.
const RETRY_AFTER_MS = 5 * 60 * 1000;

type Entry = {url: string | null; at: number};

const links = new Map<string, Entry>();
const listeners = new Set<() => void>();
// Goes up at each log out, so that a late answer for the last person is dropped.
let owner = 0;

const changed = () => listeners.forEach(listener => listener());

export const watchPhotos = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const photoLink = (userId: string) => links.get(userId)?.url ?? null;

export const isFresh = (userId: string) => {
  const entry = links.get(userId);
  return !!entry && Date.now() - entry.at < (entry.url ? LINK_MS : NONE_MS);
};

// True when the link was old enough that asking again could help.
export const dropStaleLink = (userId: string) => {
  const entry = links.get(userId);
  if (!entry || Date.now() - entry.at < RETRY_AFTER_MS) {
    return false;
  }
  links.delete(userId);
  changed();
  return true;
};

const save = (userId: string, url: string | null) => {
  links.set(userId, {url, at: Date.now()});
  changed();
};

export const setPhotoLink = save;

// Call before asking. The returned function keeps the answer.
export const photoKeeper = (userId: string) => {
  const asked = owner;
  return (url: string | null) => {
    if (asked === owner) {
      save(userId, url);
    }
  };
};

export const forgetPhotos = () => {
  owner++;
  links.clear();
  changed();
};
