import {parseDate} from '../utils/date';
import {formatAddress, getAddresses} from './addresses';
import {request} from './api';
import {Place} from './places';
import {Booking, BookingStatus, cancelBooking, getMyRides, Ride} from './rides';

export type TripDraft = {
  pickup: Place;
  destination: Place;
  // 'immediate', or the chosen days as YYYY-MM-DD.
  dates: 'immediate' | string[];
  // As HH:MM. Not used when the trip is immediate.
  time: string;
  seats: number;
  // TODO(backend): rides have nowhere to store these two, so they are not sent.
  runTypes: string[];
  dayRanges: string[];
};

// The backend only accepts a future time, so "immediately" leaves a short gap.
const IMMEDIATE_MINUTES = 10;

export const toDeparture = (day: string, time: string) => {
  const [year, month, date] = day.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, date, hours, minutes);
};

// The user's home address, or their first saved one.
export const getSavedAddress = async (): Promise<Place | null> => {
  const addresses = await getAddresses();
  const saved = addresses.find(({label}) => label === 'Home') ?? addresses[0];
  return saved
    ? {
        name: saved.building,
        address: formatAddress(saved),
        latitude: saved.latitude,
        longitude: saved.longitude,
      }
    : null;
};

export type PostedTrip = {
  // One ride is created for each chosen day.
  rides: number;
  // False when Google found no route, which hides the ride from riders.
  searchable: boolean;
};

export const postTrip = async (trip: TripDraft): Promise<PostedTrip> => {
  const departures =
    trip.dates === 'immediate'
      ? [new Date(Date.now() + IMMEDIATE_MINUTES * 60000)]
      : trip.dates.map(day => toDeparture(day, trip.time));

  let searchable = true;
  for (let index = 0; index < departures.length; index++) {
    try {
      const ride = await request<Ride>('/rides', {
        method: 'POST',
        body: {
          pickup: trip.pickup,
          destination: trip.destination,
          departureTime: departures[index].toISOString(),
          offeredSeats: trip.seats,
        },
      });
      searchable = searchable && ride.routeGenerationState === 'READY';
    } catch (error: any) {
      if (index === 0) {
        throw error;
      }
      throw new Error(
        `Only ${index} of ${departures.length} days were posted. Check All Trips before trying again. ${error.message}`,
      );
    }
  }
  return {rides: departures.length, searchable};
};

export type Trip = {
  id: string;
  role: 'Driving' | 'Riding';
  from: string;
  to: string;
  departure: Date;
  status: string;
  canCancel: boolean;
};

const formatStatus = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ');

const fromRide = (ride: Ride): Trip => ({
  id: ride.rideId,
  role: 'Driving',
  from: ride.pickup.name,
  to: ride.destination.name,
  departure: parseDate(ride.departureTime),
  status: formatStatus(ride.status),
  canCancel: ride.status === 'SCHEDULED',
});

const canCancelBooking = (status: BookingStatus, ride: Booking['ride']) =>
  (ride.status === 'SCHEDULED' &&
    (status === 'PENDING' || status === 'ACCEPTED')) ||
  (ride.status === 'IN_PROGRESS' && status === 'ACCEPTED');

const fromBooking = ({
  bookingId,
  pickupLabel,
  dropLabel,
  status,
  ride,
}: Booking): Trip => ({
  id: bookingId,
  role: 'Riding',
  from: pickupLabel ?? ride.pickupName,
  to: dropLabel ?? ride.destinationName,
  departure: parseDate(ride.departureTime),
  status: formatStatus(status),
  canCancel: canCancelBooking(status, ride),
});

// Rides the user drives and rides they booked, latest departure first.
export const getTrips = async (): Promise<Trip[]> => {
  const [rides, bookings] = await Promise.all([
    getMyRides(),
    request<Booking[]>('/bookings/mine'),
  ]);
  return [...rides.map(fromRide), ...bookings.map(fromBooking)].sort(
    (a, b) => b.departure.getTime() - a.departure.getTime(),
  );
};

export const cancelTrip = async ({id, role}: Trip): Promise<void> => {
  if (role === 'Riding') {
    await cancelBooking(id);
  } else {
    await request(`/rides/${id}/cancel`, {method: 'POST'});
  }
};
