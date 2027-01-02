import {useSyncExternalStore} from 'react';
import {Alert} from 'react-native';

import {Nav} from '../navigation/routes';
import {Place} from '../services/places';
import {Detour, NewRide} from '../services/rides';
import {getMyVehicle, Vehicle} from '../services/vehicles';
import {pad} from '../utils/date';

// The ride being offered, shared by the screens that build it.
export type Offer = {
  from?: Place;
  to?: Place;
  time: Date;
  seats: number;
  stops: Place[];
  // The days it repeats on, 0 for Sunday. Empty when it does not repeat.
  days: number[];
  until: Date;
  quiet: boolean;
  ac: boolean;
  bags: boolean;
  detour: Detour;
};

const DAY = 86400000;

const newOffer = (): Offer => {
  // The next whole ten minutes at least an hour from now.
  const time = new Date(Math.ceil((Date.now() + 3600000) / 600000) * 600000);
  return {
    from: undefined,
    to: undefined,
    time,
    seats: 3,
    stops: [],
    days: [],
    until: new Date(Date.now() + 90 * DAY),
    quiet: false,
    ac: true,
    bags: false,
    detour: 10,
  };
};

let offer = newOffer();
const listeners = new Set<() => void>();

export const getOffer = () => offer;

export const updateOffer = (change: Partial<Offer>) => {
  offer = {...offer, ...change};
  listeners.forEach(listener => listener());
};

export const resetOffer = () => updateOffer(newOffer());

export const useOffer = () =>
  useSyncExternalStore(listener => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, getOffer);

const DAY_NAMES = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];
export const WEEKDAYS = [1, 2, 3, 4, 5];
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

export const sameDays = (a: number[], b: number[]) =>
  a.length === b.length && a.every(day => b.includes(day));

export const toRepeatSchedule = ({
  days,
  until,
}: Offer): NewRide['repeatSchedule'] => {
  if (!days.length) {
    return undefined;
  }
  const endDate = [
    until.getFullYear(),
    pad(until.getMonth() + 1),
    pad(until.getDate()),
  ].join('-');
  if (sameDays(days, EVERY_DAY)) {
    return {frequency: 'DAILY', endDate};
  }
  if (sameDays(days, WEEKDAYS)) {
    return {frequency: 'WEEKDAYS', endDate};
  }
  return {
    frequency: 'WEEKLY',
    daysOfWeek: [...days].sort().map(day => DAY_NAMES[day]),
    endDate,
  };
};

// Opens whatever stands between the user's car and offering a ride.
export const openCar = (
  navigation: Pick<Nav, 'navigate'>,
  car: Vehicle | undefined,
) => {
  if (!car) {
    navigation.navigate('AddCar');
  } else if (car.reviewStatus === 'PENDING') {
    navigation.navigate('CarInReview');
  } else {
    navigation.navigate('CarRejected', {car});
  }
};

// The + button: offer a ride, or first get a car approved.
export const openOfferRide = async (navigation: Pick<Nav, 'navigate'>) => {
  try {
    const car = await getMyVehicle();
    if (car?.reviewStatus === 'APPROVED') {
      updateOffer({seats: Math.min(offer.seats, car.noOfSeats)});
      navigation.navigate('PublishRide');
    } else {
      openCar(navigation, car);
    }
  } catch (error) {
    Alert.alert('That did not work', (error as Error).message);
  }
};
