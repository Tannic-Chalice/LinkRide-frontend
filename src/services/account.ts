import {request} from './api';
import {Place} from './places';

export type Profile = {
  id: string;
  fullName: string;
  collegeEmail: string;
  phoneNumber: string;
  gender: string | null;
  rating: number | null;
  ridesShared: number;
  // Rupees.
  saved: number;
  paused: boolean;
  // Null when there is no end date.
  pausedUntil: string | null;
};

export const getProfile = () => request<Profile>('/users/me');

export const saveProfile = (
  profile: Pick<Profile, 'fullName' | 'phoneNumber' | 'gender'>,
) => request<Profile>('/users/me', {method: 'PATCH', body: profile});

export type College = {
  name: string;
  // Blank when any email address may sign up.
  emailDomain: string;
  campus: Place;
  riderCostPerKm: number;
};

let college: College | undefined;

// The college never changes while the app is open, so ask only once.
export const getCollege = async (): Promise<College> => {
  college = college ?? (await request<College>('/college', {signedIn: false}));
  return college;
};

export type ReportReason =
  | 'UNSAFE_DRIVING'
  | 'RUDE'
  | 'DID_NOT_SHOW_UP'
  | 'WRONG_CAR_OR_PERSON'
  | 'SOMETHING_ELSE'
  | 'ACCOUNT_HELP';

export const sendReport = (report: {
  reason: ReportReason;
  details?: string;
  bookingId?: string;
}) => request<void>('/reports', {method: 'POST', body: report});
