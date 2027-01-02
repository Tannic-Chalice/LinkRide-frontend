import {request} from './api';

export type Place = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

// The best match for a typed address. The address may match only roughly, so
// show the result to the user before using it.
export const findPlace = async (query: string): Promise<Place> => {
  const places = await request<Place[]>(
    `/geocode?query=${encodeURIComponent(query)}`,
  );
  if (places.length === 0) {
    throw new Error(`Could not find “${query}”. Try adding the area and city.`);
  }
  return places[0];
};

// Up to five matches for a typed address, best first.
export const searchPlaces = (query: string) =>
  request<Place[]>(`/geocode?query=${encodeURIComponent(query)}`);

// The place at a point on the map.
export const placeAt = async (
  latitude: number,
  longitude: number,
): Promise<Place> => {
  const [place] = await request<Place[]>(
    `/geocode?lat=${latitude}&lng=${longitude}`,
  );
  return {
    name: place?.name ?? 'Pinned place',
    address:
      place?.address ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    latitude,
    longitude,
  };
};
