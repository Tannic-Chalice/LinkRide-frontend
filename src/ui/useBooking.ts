import {useEffect, useRef} from 'react';
import {useNavigation} from '@react-navigation/native';

import {Nav} from '../navigation/routes';
import {Booking, BookingStatus, getBooking} from '../services/rides';
import {openBooking} from '../utils/booking';
import {useLoad} from './useLoad';

const CHECK_EVERY_MS = 5000;

// Follows a booking while its screen is open, and moves on to the right screen
// when it is no longer in one of these states.
export const useBooking = (
  bookingId: string,
  states: BookingStatus[],
  // Where to go instead for some states.
  onChange?: (booking: Booking) => boolean,
) => {
  const navigation = useNavigation<Nav>();
  const result = useLoad(() => getBooking(bookingId), CHECK_EVERY_MS);
  const {data} = result;
  const moved = data && !states.includes(data.status);

  useEffect(() => {
    if (data && moved && !onChange?.(data)) {
      openBooking(navigation, data, 'replace');
    }
    // Only when the state changes, not on every check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.status]);

  // Keep showing the last state that fits while the next screen slides in.
  const shown = useRef<Booking>();
  if (data && !moved) {
    shown.current = data;
  }
  return {...result, data: shown.current};
};
