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
  | 'Arrived'
  | 'PastRide';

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

// The rider still has something to do about paying.
export const isOwed = ({
  paymentReceivedAt,
  riderPaidAt,
  paymentDisputedAt,
}: Booking) => !paymentReceivedAt && (!riderPaidAt || !!paymentDisputedAt);

// Opens the screen a rider should see for the state their booking is in.
export const openBooking = (
  navigation: Pick<Nav, 'navigate' | 'replace'>,
  booking: Booking,
  how: 'navigate' | 'replace' = 'navigate',
) => {
  const {bookingId, status, paymentDisputedAt, myRating} = booking;
  // TypeScript cannot match a name chosen here to its params. All of these
  // screens take the booking's id or nothing.
  const go = navigation[how] as unknown as (
    name: ScreenName,
    params: Routes['OnTheWay'],
  ) => void;
  // A finished ride that is paid for or rated is history, not something to do,
  // unless the driver says the money did not arrive.
  const past =
    status === 'COMPLETED' &&
    (!isOwed(booking) || (!!myRating && !paymentDisputedAt));
  go(past ? 'PastRide' : SCREENS[status], {bookingId});
};
