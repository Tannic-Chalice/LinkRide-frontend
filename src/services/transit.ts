import {LatLng} from '../utils/polyline';
import {request} from './api';

export type JourneyLeg = {
  mode: 'WALK' | 'AUTO' | 'BUS' | 'METRO';
  line: string | null;
  // Null at the two ends, which are the rider's own places.
  from: string | null;
  to: string | null;
  departs?: string | null;
  minutes: number;
};

export type Journey = {
  leaveAt: string;
  arriveAt: string;
  minutes: number;
  // Worked out from how often a service runs, not from a timetable.
  estimated: boolean;
  legs: JourneyLeg[];
};

const point = ({latitude, longitude}: LatLng) => ({latitude, longitude});

export const getJourneys = async (
  from: LatLng,
  to: LatLng,
  when: {arriveBy: string} | {leaveAt: string},
) => {
  const {journeys} = await request<{journeys: Journey[]}>('/transit/journeys', {
    method: 'POST',
    body: {from: point(from), to: point(to), ...when},
  });
  return journeys;
};
