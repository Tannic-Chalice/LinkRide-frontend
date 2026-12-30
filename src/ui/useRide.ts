import {getRide, getRideBookings} from '../services/rides';
import {useLoad} from './useLoad';

// A ride the user drives, with the riders who have a seat on it.
export const useRide = (rideId: string) =>
  useLoad(async () => {
    const [ride, bookings] = await Promise.all([
      getRide(rideId),
      getRideBookings(rideId),
    ]);
    const riders = bookings
      .filter(({status}) => ['ACCEPTED', 'CHECKED_IN'].includes(status))
      .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
    return {ride, bookings, riders};
  }, 5000);
