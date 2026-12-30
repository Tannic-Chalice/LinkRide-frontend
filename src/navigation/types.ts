import {Language} from '../data/signInText';
import {RideRequest} from '../services/jobs';
import {TripDraft} from '../services/trips';
import {Account, Payee, Receipt} from '../services/wallet';

export type RootStackParamList = {
  Welcome: undefined;
  Language: undefined;
  SignIn: {language: Language};
  Otp: {phone: string};
  AllowLocation: undefined;
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  NewTripLocation: undefined;
  NewTripDate: Pick<TripDraft, 'pickup' | 'destination'>;
  NewTripPreferences: Pick<
    TripDraft,
    'pickup' | 'destination' | 'dates' | 'time'
  >;
  SearchingRiders: {trip: TripDraft};
  Wallet: undefined;
  Transactions: undefined;
  Scanner: undefined;
  AllTrips: undefined;
  Jobs: undefined;
  Expenses: undefined;
  Ledger: undefined;
  Notifications: undefined;
  Addresses: undefined;
  AddAddress: {addressId: string} | undefined;
  NewExpense: undefined;
  Chats: undefined;
  Chat: {chatId: string};
  RecentCalls: undefined;
  StartTrip: {request: RideRequest};
  TripStarted: {request: RideRequest};
  RateTrip: {name: string};
  PaymentDetails: {amount: number; upiId: string};
  PayAmount: {payee: Payee};
  PayPin: {payee: Payee; amount: number; account: Account};
  PaymentDone: {receipt: Receipt};
  Receipt: {receipt: Receipt};
  Profile: undefined;
  Status: undefined;
  About: undefined;
};
