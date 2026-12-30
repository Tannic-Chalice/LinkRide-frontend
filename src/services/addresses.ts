import {request} from './api';
import {Place} from './places';

export const ADDRESS_LABELS = ['Home', 'College', 'Other'];

export type AddressDraft = {
  label: string;
  building: string;
  area: string;
  landmark: string;
};

export type Address = AddressDraft & {
  id: string;
  latitude: number;
  longitude: number;
};

type Favorite = {
  favoriteId: string;
  label: string;
  address: string;
  latitude: number;
  longitude: number;
};

// The backend allows one HOME and one WORK address, and any number of CUSTOM
// ones up to its limit of six addresses.
const KINDS: Record<string, {type: string; icon: string}> = {
  Home: {type: 'HOME', icon: 'HOME'},
  College: {type: 'WORK', icon: 'SCHOOL'},
  Other: {type: 'CUSTOM', icon: 'STAR'},
};

export const formatAddress = ({
  building,
  area,
  landmark,
}: Pick<AddressDraft, 'building' | 'area' | 'landmark'>) =>
  [building, area, landmark].filter(Boolean).join(', ');

// The backend stores the address as one line, so a saved landmark comes back as
// part of the area.
const toAddress = (favorite: Favorite): Address => {
  const [building, ...rest] = favorite.address.split(', ');
  return {
    id: favorite.favoriteId,
    label: favorite.label,
    building,
    area: rest.join(', '),
    landmark: '',
    latitude: favorite.latitude,
    longitude: favorite.longitude,
  };
};

export const getAddresses = async (): Promise<Address[]> => {
  // Saved addresses only come with the home data. It requires a position, but
  // just sends it back, so zeros are fine until the app can read the location.
  const home = await request<{favorites: Favorite[]}>('/home?lat=0&lng=0');
  return home.favorites.map(toAddress);
};

// Adds the address, or updates it when an id is given.
export const saveAddress = async (
  draft: AddressDraft,
  {latitude, longitude}: Place,
  id?: string,
): Promise<void> => {
  await request(id ? `/favorites/${id}` : '/favorites', {
    method: id ? 'PUT' : 'POST',
    body: {
      ...(KINDS[draft.label] ?? KINDS.Other),
      label: draft.label,
      address: formatAddress(draft),
      latitude,
      longitude,
    },
  });
};

export const deleteAddress = (id: string) =>
  request<void>(`/favorites/${id}`, {method: 'DELETE'});
