import {Nav, Routes} from '../navigation/routes';
import {Booking} from '../services/rides';

type ScreenName =
  | 'WaitingForReply'
  | 'OnTheWay'
  | 'InRide'
  | 'SeatDeclined'
  | 'RequestExpired'
  | 'RideCancelled'
  | 'MarkedNoShow'
  | 'Arrived';

const SCREENS: Record<Booking['status'], ScreenName> = {
  PENDING: 'WaitingForReply',
  ACCEPTED: 'OnTheWay',
  CHECKED_IN: 'InRide',
  REJECTED: 'SeatDeclined',
  EXPIRED: 'RequestExpired',
  CANCELLED: 'RideCancelled',
  NO_SHOW: 'MarkedNoShow',
  COMPLETED: 'Arrived',
};

// Opens the screen a rider should see for the state their booking is in.
export const openBooking = (
  navigation: Pick<Nav, 'navigate' | 'replace'>,
  {bookingId, status}: Booking,
  how: 'navigate' | 'replace' = 'navigate',
) => {
  // TypeScript cannot match a name chosen here to its params. All of these
  // screens take the booking's id or nothing.
  const go = navigation[how] as unknown as (
    name: ScreenName,
    params: Routes['OnTheWay'],
  ) => void;
  go(SCREENS[status], {bookingId});
};
