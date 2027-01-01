import {
  Booking,
  getMyBookings,
  getMyRides,
  getReceivedBookings,
  Ride,
} from '../services/rides';
import {isOwed} from './booking';
import {parseDate} from './date';

export type TripTarget =
  | {
      name: 'Driving' | 'CollectPayment' | 'TripDetails';
      params: {rideId: string};
    }
  | {name: 'InRide' | 'OnTheWay' | 'Arrived'; params: {bookingId: string}};

const DRIVER_TRIPS = ['Driving', 'CollectPayment', 'TripDetails'];

export const isDriverTrip = (trip: TripTarget) =>
  DRIVER_TRIPS.includes(trip.name);

// Goes to a trip from Home or the driver's home. A drive keeps the driver's home
// beneath it, which is where ending the ride returns to.
export const goToTrip = (
  navigate: unknown,
  here: 'Home' | 'DriverHome',
  trip: TripTarget,
) => {
  // TypeScript cannot match a name chosen elsewhere to its params.
  const go = navigate as (name: string, params?: object) => void;
  if (here === 'Home' && isDriverTrip(trip)) {
    go('DriverHome');
  }
  go(trip.name, trip.params);
};

const MINUTE = 60000;
const SOON = 30 * MINUTE;
// A ride that has not started an hour after its time is not happening.
const LATE = 60 * MINUTE;
const PAYMENT_WINDOW = 24 * 60 * MINUTE;

// The trip someone is in the middle of, if any, the most pressing first.
export const liveTrip = (
  mine: Booking[],
  received: Booking[],
  rides: Ride[],
  now = Date.now(),
): TripTarget | undefined => {
  const until = (time: string) => parseDate(time).getTime() - now;
  const soon = (time: string) => until(time) <= SOON && until(time) >= -LATE;
  const recent = ({pickupTime}: Booking) => until(pickupTime) > -PAYMENT_WINDOW;

  const driving = rides.find(({status}) => status === 'IN_PROGRESS');
  if (driving) {
    return {name: 'Driving', params: {rideId: driving.rideId}};
  }

  const seat = (name: 'InRide' | 'OnTheWay' | 'Arrived', found?: Booking) =>
    found && {name, params: {bookingId: found.bookingId}};
  const accepted = mine.filter(({status}) => status === 'ACCEPTED');
  const riding =
    seat(
      'InRide',
      mine.find(({status}) => status === 'CHECKED_IN'),
    ) ??
    seat(
      'OnTheWay',
      accepted.find(({ride}) => ride.status === 'IN_PROGRESS'),
    ) ??
    seat(
      'Arrived',
      mine.find(
        b =>
          b.status === 'COMPLETED' &&
          isOwed(b) &&
          // Rated already means done with it, unless the driver says otherwise.
          (!b.myRating || !!b.paymentDisputedAt) &&
          recent(b),
      ),
    );
  if (riding) {
    return riding;
  }

  const unconfirmed = received.find(
    b => b.status === 'COMPLETED' && !b.paymentReceivedAt && recent(b),
  );
  if (unconfirmed) {
    return {name: 'CollectPayment', params: {rideId: unconfirmed.rideId}};
  }

  const leaving = rides.find(
    ride =>
      ride.status === 'SCHEDULED' &&
      soon(ride.departureTime) &&
      received.some(
        ({rideId, status}) =>
          rideId === ride.rideId &&
          (status === 'ACCEPTED' || status === 'CHECKED_IN'),
      ),
  );
  if (leaving) {
    return {name: 'TripDetails', params: {rideId: leaving.rideId}};
  }

  return seat(
    'OnTheWay',
    accepted.find(({pickupTime}) => soon(pickupTime)),
  );
};

// Asks the server, never saved data. Undefined when it cannot answer.
export const findLiveTrip = async (): Promise<TripTarget | undefined> => {
  try {
    const [mine, received, rides] = await Promise.all([
      getMyBookings(),
      getReceivedBookings(),
      getMyRides(),
    ]);
    return liveTrip(mine, received, rides);
  } catch {
    return undefined;
  }
};
