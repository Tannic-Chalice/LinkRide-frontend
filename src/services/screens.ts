// What the tabs show, kept here so that it can be fetched before they are opened.
import {getCollege, getProfile} from './account';
import {keeper} from './cache';
import {getFavorites} from './favorites';
import {getMyBookings} from './rides';
import {getMyVehicle} from './vehicles';

export const loadTrips = async () => {
  const [bookings, college] = await Promise.all([
    getMyBookings(),
    getCollege(),
  ]);
  bookings.sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
  return {bookings, college};
};

export const loadMe = async () => {
  const [profile, college, car, places] = await Promise.all([
    getProfile(),
    getCollege(),
    getMyVehicle(),
    getFavorites(),
  ]);
  return {profile, college, car, places};
};

export const fetchAhead = () => {
  const fetchInto = (key: string, load: () => Promise<unknown>) => {
    const keep = keeper(key);
    // A failure here is shown when the screen itself asks.
    load().then(keep, () => {});
  };
  fetchInto('trips', loadTrips);
  fetchInto('me', loadMe);
};
