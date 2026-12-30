// PLACEHOLDER: the trips backend is still being built. Screens only call the
// functions below, so connecting it later should only mean changing this file.

import {getRideRequests, RideRequest} from './jobs';

export type TripDraft = {
  location: string;
  // 'immediate', or the chosen days as YYYY-MM-DD.
  dates: 'immediate' | string[];
  runTypes: string[];
  dayRanges: string[];
};

// TODO(backend): load the address saved on the user's profile.
export const getSavedAddress = async (): Promise<string | null> =>
  'Hebbal BMTC Bus Stop, Bangalore';

// TODO(backend): create the trip, then return the riders who match it.
export const findRiders = async (_trip: TripDraft): Promise<RideRequest[]> =>
  getRideRequests();
