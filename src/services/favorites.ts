import {request} from './api';
import {Place} from './places';

export const MAX_FAVORITES = 6;

export type Favorite = {
  favoriteId: string;
  label: string;
  type: 'HOME' | 'WORK' | 'CUSTOM';
  icon: string;
  address: string;
  latitude: number;
  longitude: number;
};

export const getFavorites = async (): Promise<Favorite[]> =>
  // Saved places only come with the home data. It asks for a position, but
  // just sends it back.
  (await request<{favorites: Favorite[]}>('/home?lat=0&lng=0')).favorites;

// Named after its address, because a driver cannot find someone's "Home".
export const toPlace = ({address, latitude, longitude}: Favorite): Place => ({
  name: address.split(',')[0],
  address,
  latitude,
  longitude,
});

const ICONS: [RegExp, string][] = [
  [/gym|fitness/i, 'GYM'],
  [/church|temple|mosque/i, 'CHURCH'],
  [/school|college/i, 'SCHOOL'],
  [/hospital|clinic/i, 'HOSPITAL'],
  [/airport/i, 'AIRPORT'],
  [/mall/i, 'MALL'],
  [/park/i, 'PARK'],
];

// Adds a place, or changes the one with this id. The one called Home is where
// "going home" rides go.
export const saveFavorite = (label: string, place: Place, id?: string) => {
  const home = /^home$/i.test(label.trim());
  return request<Favorite>(id ? `/favorites/${id}` : '/favorites', {
    method: id ? 'PUT' : 'POST',
    body: {
      label: label.trim(),
      type: home ? 'HOME' : 'CUSTOM',
      icon: home
        ? 'HOME'
        : ICONS.find(([pattern]) => pattern.test(label))?.[1] ?? 'STAR',
      address: place.address,
      latitude: place.latitude,
      longitude: place.longitude,
    },
  });
};

export const deleteFavorite = (id: string) =>
  request<void>(`/favorites/${id}`, {method: 'DELETE'});

export const reorderFavorites = (ids: string[]) =>
  request<Favorite[]>('/favorites/reorder', {
    method: 'PATCH',
    body: ids.map((favoriteId, index) => ({
      favoriteId,
      displayOrder: index + 1,
    })),
  });
