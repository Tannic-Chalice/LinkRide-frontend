// PLACEHOLDER: sample ride requests until the backend can supply them.

export type RideRequest = {
  id: string;
  name: string;
  phone: string;
  rating: string;
  destination: string;
  departure: string;
  pickup: string;
  distanceKm: number;
  minutes: number;
  // Rupees.
  tripCost: number;
};

const SAMPLE = {phone: '+91 00000 00000', rating: '4.9 based on 100 ratings'};

let requests: RideRequest[] = [
  {
    ...SAMPLE,
    id: '1',
    name: 'Rahul',
    destination: 'College',
    departure: '20 Feb, 08:00 AM',
    pickup: 'Hebbal Bus Stop, Bangalore',
    distanceKm: 1.5,
    minutes: 8,
    tripCost: 60,
  },
  {
    ...SAMPLE,
    id: '2',
    name: 'Priya',
    destination: 'College',
    departure: '20 Feb, 08:15 AM',
    pickup: 'Yelahanka New Town, Bangalore',
    distanceKm: 4,
    minutes: 15,
    tripCost: 80,
  },
  {
    ...SAMPLE,
    id: '3',
    name: 'Arjun',
    destination: 'Home',
    departure: '20 Feb, 04:30 PM',
    pickup: 'College Main Gate, Bangalore',
    distanceKm: 3,
    minutes: 12,
    tripCost: 50,
  },
];

const remove = (id: string) => {
  requests = requests.filter(request => request.id !== id);
};

// TODO(backend): load the students asking for a ride near this driver.
export const getRideRequests = async (): Promise<RideRequest[]> => requests;

// TODO(backend): tell the backend that the driver declined this request.
export const declineRideRequest = async (id: string): Promise<void> =>
  remove(id);

// TODO(backend): mark the ride as finished.
export const finishRide = async (id: string): Promise<void> => remove(id);

// TODO(backend): save the rating.
export const rateRide = async (
  _name: string,
  _stars: number,
  _comment: string,
): Promise<void> => {};
