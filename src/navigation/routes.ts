import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {Favorite} from '../services/favorites';
import {Place} from '../services/places';
import {Match, Search, SearchOptions} from '../services/rides';
import {Vehicle} from '../services/vehicles';

export type Routes = {
  // Start
  Welcome: undefined;
  SignUp: undefined;
  Terms: undefined;
  CheckEmail: {email: string};
  EmailResent: undefined;
  LogIn: {email?: string} | undefined;
  ForgotPassword: undefined;
  ResetSent: undefined;
  AccountPaused: undefined;
  Update: {version: string; url: string};
  ContactAdmin: undefined;
  AllowLocation: undefined;
  AllowNotifications: undefined;

  // Find a ride
  Home: undefined;
  WhereTo: {home?: boolean} | undefined;
  PickTime: {origin: Place; destination: Place} | {offer: true};
  SearchOptions: {options: SearchOptions};
  RideList: {search: Search};
  RideDetails: {match: Match; search: Search};

  // Take the ride
  RequestSent: {bookingId: string};
  WaitingForReply: {bookingId: string};
  SeatConfirmed: {bookingId: string};
  SeatDeclined: {bookingId: string};
  RequestExpired: undefined;
  RideCancelled: {bookingId: string};
  MarkedNoShow: {bookingId: string};
  CancelBooking: {bookingId: string; driver: string};
  OnTheWay: {bookingId: string};
  DriverArrived: {bookingId: string};
  NotMovingYet: {driver: string};
  ScanCode: {bookingId: string; driver: string};
  CodeEmailed: undefined;
  CheckedIn: {bookingId: string; driver: string};
  InRide: {bookingId: string};
  ShareTrip: {bookingId: string};
  Arrived: {bookingId: string};
  PastRide: {bookingId: string};
  FinishingRide: {bookingId: string; name: string; userId?: string};
  Rate: {
    bookingId: string;
    name: string;
    userId?: string;
    rider?: boolean;
    next?: RatePerson[];
  };

  // Your stuff
  Trips: undefined;
  Wallet: undefined;
  AddMoney: undefined;
  SendMoney: undefined;
  GetMoney: undefined;
  Me: undefined;
  MyDetails: undefined;
  TrustedContact: undefined;
  DeleteAccount: undefined;
  SavedPlaces: undefined;
  EditPlace: {place?: Favorite} | undefined;
  ReorderPlaces: {places: Favorite[]};
  DeletePlace: {place: Favorite};
  PlacesFull: undefined;
  Notifications: undefined;
  NotificationSettings: undefined;
  Report: {bookingId?: string} | undefined;
  ReportSent: {aboutPerson: boolean};

  // Drive
  MyCar: {car: Vehicle};
  AddCar: {car?: Vehicle} | undefined;
  CarInReview: undefined;
  CarRejected: {car: Vehicle};
  DriverHome: undefined;
  PublishRide: undefined;
  RideOptions: undefined;
  FindPlace: {field: 'from' | 'to' | 'stop'};
  OffCampus: undefined;
  RidePublished: {findable: boolean};
  RideRequests: undefined;
  TripDetails: {rideId: string};
  WhosAboard: {rideId: string};
  ShowQr: {bookingId: string; name: string};
  EnterCode: {bookingId: string; name: string};
  CodeLocked: {bookingId: string; name: string};
  CancelMyRide: {rideId: string};
  RemoveRider: {bookingId: string; name: string; userId?: string};
  Driving: {rideId: string};
  NoShow: {bookingId: string; name: string; userId?: string};
  CollectPayment: {rideId: string};
};

export type RatePerson = {
  bookingId: string;
  name: string;
  userId?: string;
};

export type Nav = NativeStackNavigationProp<Routes>;

export type ScreenProps<Name extends keyof Routes> = NativeStackScreenProps<
  Routes,
  Name
>;
