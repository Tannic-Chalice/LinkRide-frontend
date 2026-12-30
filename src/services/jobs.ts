import {formatDateTime, parseDate} from '../utils/date';
import {request} from './api';
import {Booking, cancelBooking, getMyRides, Ride} from './rides';

// A student who asked to join, or has joined, one of this driver's rides.
export type RideRequest = {
  id: string;
  rideId: string;
  name: string;
  // Null until the driver accepts the request.
  phone: string | null;
  destination: string;
  departure: string;
  pickup: string;
  // For the driver's whole route. Null when Google could not find one.
  distanceKm: number | null;
  minutes: number | null;
  // Rupees.
  tripCost: number | null;
  status: 'PENDING' | 'ACCEPTED' | 'CHECKED_IN';
  rideStarted: boolean;
};

const OPEN = ['PENDING', 'ACCEPTED', 'CHECKED_IN'];

const toRequest = (ride: Ride, booking: Booking): RideRequest => ({
  id: booking.bookingId,
  rideId: ride.rideId,
  name: booking.passengerName,
  phone: booking.passengerPhone,
  destination: booking.dropLabel ?? ride.destination.name,
  departure: formatDateTime(parseDate(ride.departureTime)),
  pickup: booking.pickupLabel ?? ride.pickup.name,
  distanceKm:
    ride.estimatedDistanceMeters === null
      ? null
      : Math.round(ride.estimatedDistanceMeters / 100) / 10,
  minutes:
    ride.estimatedDurationSeconds === null
      ? null
      : Math.round(ride.estimatedDurationSeconds / 60),
  tripCost: booking.fareEstimate,
  status: booking.status as RideRequest['status'],
  rideStarted: ride.status === 'IN_PROGRESS',
});

// Everyone on, or asking to join, the driver's upcoming and current rides.
export const getRideRequests = async (): Promise<RideRequest[]> => {
  const rides = (await getMyRides()).filter(
    ({status}) => status === 'SCHEDULED' || status === 'IN_PROGRESS',
  );
  const requests = await Promise.all(
    rides.map(async ride => {
      const bookings = await request<Booking[]>(
        `/rides/${ride.rideId}/bookings`,
      );
      return bookings
        .filter(({status}) => OPEN.includes(status))
        .map(booking => toRequest(ride, booking));
    }),
  );
  return requests.flat();
};

const post = async (path: string, body?: object): Promise<void> => {
  await request(path, {method: 'POST', body});
};

export const acceptRideRequest = (id: string) => post(`/bookings/${id}/accept`);

// Turns down a new request, or cancels one that was already accepted.
export const declineRideRequest = ({id, status}: RideRequest) =>
  status === 'PENDING' ? post(`/bookings/${id}/reject`) : cancelBooking(id);

// Starts the ride for everyone on it. Requests still waiting then expire.
export const startRide = (rideId: string) => post(`/rides/${rideId}/start`);

// TODO(backend): the code is only written to the server log, so the rider does
// not receive it yet.
export const sendCheckInCode = (id: string) =>
  post(`/bookings/${id}/boarding/otp`);

export const checkIn = (id: string, otp: string) =>
  post(`/bookings/${id}/boarding/otp/verify`, {otp});

// How many riders would be marked as a no-show if the ride finished now.
export const countNotCheckedIn = async (rideId: string): Promise<number> => {
  const {totalPassengers, checkedIn} = await request<{
    totalPassengers: number;
    checkedIn: number;
  }>(`/rides/${rideId}/boarding-status`);
  return totalPassengers - checkedIn;
};

// Finishes the ride for everyone on it.
export const finishRide = (rideId: string) => post(`/rides/${rideId}/complete`);

// TODO(backend): save the rating.
export const rateRide = async (
  _name: string,
  _stars: number,
  _comment: string,
): Promise<void> => {};
