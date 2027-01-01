import {ApiError, request} from './api';
import {getAuthData} from './storage';
import {Place} from './places';

export type Profile = {
  id: string;
  fullName: string;
  collegeEmail: string;
  phoneNumber: string;
  gender: string | null;
  // Where riders send money. Only your own profile carries it.
  upiId: string | null;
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
  profile: Pick<Profile, 'fullName' | 'phoneNumber' | 'gender'> & {
    // Empty clears it.
    upiId: string;
  },
) => request<Profile>('/users/me', {method: 'PATCH', body: profile});

export const logOutEverywhere = () =>
  request<void>('/account/logout-all', {method: 'POST'});

export const deleteAccount = (password: string) =>
  request<void>('/account', {method: 'DELETE', body: {password}});

export type TrustedContact = {name: string; phone: string};

const CONTACT = '/safety/trusted-contact';

// Null when none is saved, which the server answers with 404.
export const getTrustedContact = () =>
  request<TrustedContact>(CONTACT).catch(error => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });

export const saveTrustedContact = (contact: TrustedContact) =>
  request<void>(CONTACT, {method: 'PUT', body: contact});

export const removeTrustedContact = () =>
  request<void>(CONTACT, {method: 'DELETE'});

export type College = {
  name: string;
  // Blank when any email address may sign up.
  emailDomain: string;
  campus: Place;
  riderCostPerKm: number;
};

let college: {askedBy: string; value: College} | undefined;

// The answer depends on who is asking, so ask once for each person.
export const getCollege = async (): Promise<College> => {
  const askedBy: string = (await getAuthData())?.user?.id ?? '';
  if (college && college.askedBy === askedBy) {
    return college.value;
  }
  const value = await request<College>('/college');
  college = {askedBy, value};
  return value;
};

// "RVCE" for rvce.edu.in: the full name is too long for buttons and headers.
export const shortName = ({name, emailDomain}: College) =>
  emailDomain ? emailDomain.split('.')[0].toUpperCase() : name;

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
