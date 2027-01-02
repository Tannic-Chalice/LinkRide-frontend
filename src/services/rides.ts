// The backend's rides and bookings, shared by the Jobs and Trips services.

import {ApiError, request} from './api';
import {Place} from './places';
import {Vehicle} from './vehicles';

export type RideStatus =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'CHECKED_IN'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'NO_SHOW'
  | 'COMPLETED';

export type PaymentMethod = 'UPI' | 'CASH';

export type Ride = {
  rideId: string;
  pickup: Place;
  destination: Place;
  departureTime: string;
  availableSeats: number;
  offeredSeats: number;
  estimatedDistanceMeters: number | null;
  estimatedDurationSeconds: number | null;
  // Riders can only find a ride whose route is READY.
  routeGenerationState: 'PENDING' | 'READY' | 'UNROUTABLE';
  status: RideStatus;
  routePolyline?: string | null;
};

export type Booking = {
  bookingId: string;
  passengerName: string;
  // Shared only while the booking is accepted or checked in.
  passengerPhone: string | null;
  pickupLabel: string | null;
  dropLabel: string | null;
  status: BookingStatus;
  // Rupees. Null when the ride has no route.
  fareEstimate: number | null;
  // What their stop adds to the drive, and when the driver would then arrive.
  addedMinutes?: number | null;
  driverArrivalTime?: string | null;
  rideId: string;
  passengerId: string;
  passengerRating: number | null;
  seatsRequested: number;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
  pickupOffRouteMeters: number | null;
  // When the driver should reach the pickup.
  pickupTime: string;
  cancelledBy: 'PASSENGER' | 'DRIVER' | null;
  // When the rider said they paid, and when the driver said it arrived.
  riderPaidAt: string | null;
  paymentReceivedAt: string | null;
  paymentMethod: PaymentMethod | null;
  paymentReference: string | null;
  // Rupees, as they stood when either side first answered.
  paidAmount: number | null;
  // When the driver said it had not arrived.
  paymentDisputedAt: string | null;
  // What you rated this ride, once you have.
  myRating?: {stars: number; tags: string[]} | null;
  ride: {
    rideId: string;
    driverId: string;
    // Shared only while the booking is accepted or checked in.
    driverPhone: string | null;
    driverRating: number | null;
    pickup: Place;
    destination: Place;
    routePolyline: string | null;
    estimatedDurationSeconds: number | null;
    vehicle: Vehicle | null;
    driverName: string;
    pickupName: string;
    destinationName: string;
    departureTime: string;
    status: RideStatus;
  };
};

export const getMyRides = () => request<Ride[]>('/rides/mine');

export const cancelBooking = async (
  bookingId: string,
  reason?: string,
): Promise<void> => {
  await request(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    body: reason ? {reason} : undefined,
  });
};

type LatLng = {latitude: number; longitude: number};

export type Match = {
  rideId: string;
  // Where on the driver's route this rider gets in and out.
  pickup: LatLng;
  drop: LatLng;
  driverName: string;
  driverRating: number | null;
  vehicle: Vehicle;
  originName: string;
  destinationName: string;
  departureTime: string;
  pickupTime: string;
  dropTime: string;
  availableSeats: number;
  walkToPickupMeters: number;
  walkFromDropMeters: number;
  fareEstimate: number;
  // Where rider and driver meet: the pickup, or going home the drop.
  meetPoint?: LatLng;
  meetBy?: 'WALK' | 'AUTO';
  meetMinutes?: number;
  reachTime?: string;
  // Outside the usual limits, shown because there is little else.
  further?: boolean;
};

export type SearchOptions = {
  seats: number;
  walkToPickup: number;
  walkFromDrop: number;
};

export type Search = {
  origin: Place;
  destination: Place;
  // An ISO date.
  time: string;
  options: SearchOptions;
};

export const DEFAULT_OPTIONS: SearchOptions = {
  seats: 1,
  walkToPickup: 750,
  walkFromDrop: 750,
};

// Whether the meeting point is where this rider gets out, not in.
export const meetsAtDrop = ({meetPoint, drop}: Match) =>
  !!meetPoint &&
  meetPoint.latitude === drop.latitude &&
  meetPoint.longitude === drop.longitude;

// Rides that fit, the soonest first. `tolerance` is how many minutes from the
// chosen time a pickup may be.
export const searchRides = async (
  {origin, destination, time, options}: Search,
  tolerance = 30,
): Promise<Match[]> => {
  const {matches} = await request<{matches: Match[]}>('/rides/search', {
    method: 'POST',
    body: {
      origin,
      destination,
      desiredDepartureTime: time,
      passengerCount: options.seats,
      timeToleranceMinutes: tolerance,
      maxWalkToPickupMeters: options.walkToPickup,
      maxWalkFromDropMeters: options.walkFromDrop,
      // Without this the server only offers rides within a walk.
      meetingPoints: true,
    },
  });
  // A server that sends arrival times has already put them in order.
  return matches[0]?.reachTime
    ? matches
    : matches.sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));
};

// `meetName` names the meeting point, so the driver goes there and not to
// wherever the rider searched from.
export const requestSeat = (
  match: Match,
  search: Search,
  meetName?: string,
) => {
  const atDrop = meetsAtDrop(match);
  // Better a vague label than one that sends the driver to the wrong place.
  const meeting = match.meetPoint && (meetName ?? 'Pinned place');
  return request<Booking>(`/rides/${match.rideId}/bookings`, {
    method: 'POST',
    body: {
      seatsRequested: search.options.seats,
      pickup: match.pickup,
      drop: match.drop,
      pickupLabel: (!atDrop && meeting) || search.origin.name,
      dropLabel: (atDrop && meeting) || search.destination.name,
    },
  });
};

export const getBooking = (id: string) => request<Booking>(`/bookings/${id}`);

export const getMyBookings = () => request<Booking[]>('/bookings/mine');

// Every booking on every ride the user offers.
export const getReceivedBookings = () =>
  request<Booking[]>('/bookings/received');

export const getRideBookings = (rideId: string) =>
  request<Booking[]>(`/rides/${rideId}/bookings`);

export const acceptBooking = (id: string) =>
  request<Booking>(`/bookings/${id}/accept`, {method: 'POST'});

export const rejectBooking = (id: string) =>
  request<Booking>(`/bookings/${id}/reject`, {method: 'POST'});

export const markPaid = (
  id: string,
  method: PaymentMethod,
  reference?: string,
) =>
  request<Booking>(`/bookings/${id}/paid`, {
    method: 'POST',
    body: {method, reference},
  });

export const markPaymentNotReceived = (id: string) =>
  request<Booking>(`/bookings/${id}/payment-not-received`, {method: 'POST'});

export const markPaymentReceived = (id: string) =>
  request<Booking>(`/bookings/${id}/payment-received`, {method: 'POST'});

export const rateBooking = (id: string, stars: number, tags: string[]) =>
  request<void>(`/bookings/${id}/rating`, {
    method: 'POST',
    body: {stars, tags},
  });

export type RepeatFrequency = 'DAILY' | 'WEEKDAYS' | 'WEEKLY';

// How many minutes a driver will go out of their way for riders, in total.
export type Detour = 0 | 5 | 10;

export type NewRide = {
  pickup: Place;
  destination: Place;
  departureTime: string;
  offeredSeats: number;
  waypoints: Place[];
  repeatSchedule?: {
    frequency: RepeatFrequency;
    daysOfWeek?: string[];
    // For example "2027-03-31".
    endDate?: string;
  };
  preferences: {quietRide: boolean; ac: boolean; trunkSpace: boolean};
  maxDetourMinutes: Detour;
};

export const publishRide = (ride: NewRide) =>
  request<Ride>('/rides', {method: 'POST', body: ride});

export const getRide = async (rideId: string): Promise<Ride> => {
  const ride = (await getMyRides()).find(item => item.rideId === rideId);
  if (!ride) {
    throw new Error('This ride could not be found.');
  }
  return ride;
};

export const cancelRide = (id: string) =>
  request<Ride>(`/rides/${id}/cancel`, {method: 'POST'});

export const startRide = (id: string) =>
  request<Ride>(`/rides/${id}/start`, {method: 'POST'});

export const completeRide = (id: string) =>
  request<Ride>(`/rides/${id}/complete`, {method: 'POST'});

export type Tracking = {
  lastLatitude: number;
  lastLongitude: number;
  remainingDurationSeconds: number;
  passengerEtas: {
    bookingId: string;
    stop: 'PICKUP' | 'DROPOFF';
    eta: string;
    arrivalState: 'EN_ROUTE' | 'APPROACHING' | 'ARRIVED';
  }[];
};

// Undefined until the driver's phone has sent its first position.
export const getTracking = async (
  rideId: string,
): Promise<Tracking | undefined> => {
  try {
    return await request<Tracking>(`/rides/${rideId}/tracking`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return undefined;
    }
    throw error;
  }
};

export const sendLocation = (
  rideId: string,
  latitude: number,
  longitude: number,
  recordedAt: Date,
) =>
  request<Tracking>(`/rides/${rideId}/location`, {
    method: 'POST',
    body: {latitude, longitude, recordedAt: recordedAt.toISOString()},
  });

export type BoardingCode = {token: string; expiresAt: string};

export const getBoardingCode = (bookingId: string, fresh = false) =>
  request<BoardingCode>(
    `/bookings/${bookingId}/boarding/qr${fresh ? '/refresh' : ''}`,
    {method: 'POST'},
  );

export const checkIn = (token: string) =>
  request<Booking>('/boarding/check-in', {method: 'POST', body: {token}});

// Emails the rider a six digit code to read out to the driver.
export const emailCode = (bookingId: string) =>
  request<void>(`/bookings/${bookingId}/boarding/otp`, {method: 'POST'});

export const verifyCode = (bookingId: string, otp: string) =>
  request<Booking>(`/bookings/${bookingId}/boarding/otp/verify`, {
    method: 'POST',
    body: {otp},
  });

export const markNoShow = (bookingId: string) =>
  request<Booking>(`/bookings/${bookingId}/boarding/no-show`, {
    method: 'POST',
  });
