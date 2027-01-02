import {jest} from '@jest/globals';

// A small stand-in for the backend, with the same paths and response shapes.

export const TOKEN = 'test-token';

const inMinutes = (minutes: number) =>
  new Date(Date.now() + minutes * 60000).toISOString();

const campus = {
  name: 'RVCE campus',
  address: 'RVCE campus, Mysore Road, Bengaluru',
  latitude: 12.9237,
  longitude: 77.4987,
};
const circle = {
  name: 'Nagarbhavi Circle',
  address: 'Nagarbhavi Circle, Bengaluru',
  latitude: 12.9606,
  longitude: 77.5093,
};

export const car = (reviewStatus = 'APPROVED') => ({
  carId: 'car-1',
  numberPlate: 'KA04BS1234',
  carMake: 'Maruti Suzuki',
  carModel: 'Dzire',
  colour: 'White',
  noOfSeats: 3,
  hasAc: true,
  reviewStatus,
  rejectionReason:
    reviewStatus === 'REJECTED' ? 'The number plate looks wrong.' : null,
  assetUrl: 'http://localhost/car.png',
});

export const booking = (
  bookingId: string,
  passengerName: string,
  status: string,
) => ({
  bookingId,
  rideId: 'ride-1',
  passengerId: `p-${bookingId}`,
  passengerName,
  passengerPhone: status === 'PENDING' ? null : '+919000000002',
  passengerRating: 4.8,
  seatsRequested: 1,
  pickupLabel: 'Nagarbhavi Circle',
  dropLabel: 'RVCE campus',
  pickupLat: circle.latitude,
  pickupLng: circle.longitude,
  dropLat: campus.latitude,
  dropLng: campus.longitude,
  pickupOffRouteMeters: 300,
  pickupTime: inMinutes(60),
  status,
  fareEstimate: 42,
  cancelledBy: null as string | null,
  riderPaidAt: null as string | null,
  paymentReceivedAt: null as string | null,
  paymentMethod: null as string | null,
  paymentReference: null as string | null,
  paidAmount: null as number | null,
  paymentDisputedAt: null as string | null,
  ride: {
    rideId: 'ride-1',
    driverId: 'd-1',
    driverName: 'Priya Patel',
    driverPhone: status === 'PENDING' ? null : '+919000000001',
    driverRating: 4.9,
    pickup: circle,
    destination: campus,
    routePolyline: null,
    estimatedDurationSeconds: 1500,
    vehicle: car(),
    pickupName: circle.name,
    destinationName: campus.name,
    departureTime: inMinutes(60),
    status: 'SCHEDULED',
  },
});

const newState = () => ({
  // Photo links by user id.
  photos: {} as Record<string, string>,
  contact: null as {name: string; phone: string} | null,
  profile: {
    id: 'u-1',
    fullName: 'Chirag H',
    collegeEmail: 'chirag@rvce.edu.in',
    phoneNumber: '+919876543210',
    gender: null as string | null,
    upiId: null as string | null,
    rating: 4.8,
    ridesShared: 42,
    saved: 1240,
    paused: false,
    pausedUntil: null,
  },
  vehicles: [car()],
  // The rides a search finds.
  journeys: [] as object[],
  matches: [
    {
      rideId: 'ride-1',
      pickup: {latitude: circle.latitude, longitude: circle.longitude},
      drop: {latitude: campus.latitude, longitude: campus.longitude},
      driverName: 'Priya Patel',
      driverRating: 4.9,
      vehicle: car(),
      originName: circle.name,
      destinationName: campus.name,
      departureTime: inMinutes(60),
      pickupTime: inMinutes(60),
      dropTime: inMinutes(85),
      availableSeats: 2,
      walkToPickupMeters: 240,
      walkFromDropMeters: 80,
      fareEstimate: 42,
    },
  ],
  // The ride the user drives, and everyone who asked for a seat on it.
  ride: {
    rideId: 'ride-1',
    pickup: circle,
    destination: campus,
    departureTime: inMinutes(60),
    availableSeats: 3,
    offeredSeats: 3,
    estimatedDistanceMeters: 12340,
    estimatedDurationSeconds: 1500,
    routeGenerationState: 'READY',
    routePolyline: null,
    status: 'SCHEDULED',
  },
  received: [] as ReturnType<typeof booking>[],
  // The seats the user asked for.
  bookings: [] as ReturnType<typeof booking>[],
  favorites: [
    {
      favoriteId: 'f-1',
      label: 'Home',
      type: 'HOME',
      icon: 'HOME',
      address: circle.address,
      latitude: circle.latitude,
      longitude: circle.longitude,
    },
  ] as any[],
  notifications: [
    {
      notificationId: 'n-1',
      title: 'Priya said yes',
      body: 'Your seat is confirmed.',
      status: 'UNREAD',
      category: 'BOOKING',
      type: 'BOOKING_ACCEPTED',
      relatedEntityType: null,
      relatedEntityId: null,
      createdAt: '2026-01-10T02:45:00.123456Z',
    },
  ] as any[],
});

export type Call = {method: string; path: string; body: any; token?: string};
// A status, a message, and the backend's name for the problem.
type Failure = [number, string, string?];

export let state = newState();
export let calls: Call[] = [];
// Set to make matching calls fail, such as {'POST /rides': [403, 'message']}.
// Status 0 stands for no connection.
export let failures: Record<string, Failure> = {};

export const called = (method: string, path: string) =>
  calls.filter(call => call.method === method && call.path === path);

const findBooking = (id: string) =>
  [...state.received, ...state.bookings].find(
    ({bookingId}) => bookingId === id,
  )!;

const setStatus = (id: string, status: string): [number, unknown] => {
  const found = findBooking(id);
  found.status = status;
  return [200, found];
};

const login = {
  user: {id: 'u-1', fullName: 'Chirag H', collegeEmail: 'chirag@rvce.edu.in'},
  accessToken: TOKEN,
  refreshToken: 'test-refresh',
};

const respond = ({method, path, body}: Call): [number, unknown?] => {
  const [route] = path.split('?');
  const [, id] =
    route.match(/^\/(?:bookings|favorites|vehicles)\/([^/]+-\d+)/) ?? [];
  switch (`${method} ${id ? route.replace(id, ':id') : route}`) {
    case 'POST /devices':
      return [200, {}];
    case 'GET /college':
      return [
        200,
        {name: 'RV College of Engineering', emailDomain: 'rvce.edu.in', campus, riderCostPerKm: 4},
      ];
    case 'POST /auth/login':
    case 'POST /auth/refresh':
      return [200, login];
    case 'POST /auth/signup':
      return [201, {...login, accessToken: null, refreshToken: null}];
    case 'POST /auth/forgot-password':
    case 'POST /auth/resend-confirmation':
    case 'POST /reports':
      return [204];
    case 'DELETE /account':
      return body.password === ' password1 '
        ? [204]
        : [400, {message: 'That password is not right'}];
    case 'POST /account/logout-all':
      return [204];
    case 'GET /safety/trusted-contact':
      return state.contact
        ? [200, state.contact]
        : [404, {message: 'No trusted contact set'}];
    case 'PUT /safety/trusted-contact':
      state.contact = body;
      return [204];
    case 'DELETE /safety/trusted-contact':
      state.contact = null;
      return [204];
    case 'PUT /account/photo':
      state.photos[state.profile.id] = 'https://files/new.jpg';
      return [200, {url: 'https://files/new.jpg'}];
    case 'DELETE /account/photo':
      delete state.photos[state.profile.id];
      return [204];
    case 'GET /users/me':
      return [200, state.profile];
    case 'PATCH /users/me':
      Object.assign(state.profile, body);
      return [200, state.profile];
    case 'GET /home':
      return [200, {favorites: state.favorites}];
    case 'POST /favorites':
      state.favorites.push({
        ...body,
        favoriteId: `f-${state.favorites.length + 1}`,
      });
      return [201, {}];
    case 'PUT /favorites/:id':
      state.favorites = state.favorites.map(item =>
        item.favoriteId === id ? {...body, favoriteId: id} : item,
      );
      return [200, {}];
    case 'DELETE /favorites/:id':
      state.favorites = state.favorites.filter(
        ({favoriteId}) => favoriteId !== id,
      );
      return [204];
    case 'GET /geocode':
      return [200, [circle]];
    case 'GET /notifications':
      return [200, {content: state.notifications}];
    case 'GET /notifications/unread-count':
      return [200, {count: state.notifications.length}];
    case 'PATCH /notifications/n-1/read':
      state.notifications[0].status = 'READ';
      return [204];
    case 'POST /notifications/read-all':
      state.notifications.forEach(item => (item.status = 'READ'));
      return [204];
    case 'GET /notifications/preferences':
      return [200, []];
    case 'GET /vehicles/mine':
      return [200, state.vehicles];
    case 'POST /vehicles':
      state.vehicles = [{...car('PENDING'), ...body}];
      return [201, state.vehicles[0]];
    case 'PUT /vehicles/:id':
      state.vehicles = [{...car('PENDING'), ...body}];
      return [200, state.vehicles[0]];
    case 'POST /transit/journeys':
      return [200, {journeys: state.journeys}];
    case 'POST /rides/search':
      return [200, {matches: state.matches}];
    case 'GET /rides/mine':
      return [200, [state.ride]];
    case 'POST /rides':
      return [201, state.ride];
    case 'POST /rides/ride-1/bookings': {
      const created = booking('b-9', 'Chirag H', 'PENDING');
      state.bookings.push(created);
      return [201, created];
    }
    case 'GET /rides/ride-1/bookings':
    case 'GET /bookings/received':
      return [200, state.received];
    case 'POST /rides/ride-1/start':
      state.ride.status = 'IN_PROGRESS';
      return [200, state.ride];
    case 'POST /rides/ride-1/cancel':
      state.ride.status = 'CANCELLED';
      return [200, state.ride];
    case 'POST /rides/ride-1/complete':
      state.ride.status = 'COMPLETED';
      state.received.forEach(item => {
        item.status = item.status === 'CHECKED_IN' ? 'COMPLETED' : 'NO_SHOW';
      });
      return [200, state.ride];
    case 'POST /rides/ride-1/location':
      return [
        200,
        {lastLatitude: body.latitude, lastLongitude: 0, passengerEtas: []},
      ];
    case 'GET /bookings/mine':
      return [200, state.bookings];
    case 'GET /bookings/:id':
      return [200, findBooking(id)];
    case 'POST /bookings/:id/accept':
      return setStatus(id, 'ACCEPTED');
    case 'POST /bookings/:id/reject':
      return setStatus(id, 'REJECTED');
    case 'POST /bookings/:id/cancel':
      return setStatus(id, 'CANCELLED');
    case 'POST /bookings/:id/boarding/no-show':
      return setStatus(id, 'NO_SHOW');
    case 'POST /bookings/:id/paid':
      Object.assign(findBooking(id), {
        riderPaidAt: inMinutes(0),
        paymentMethod: body.method,
        paymentReference: body.reference ?? null,
        paymentDisputedAt: null,
      });
      return [200, findBooking(id)];
    case 'POST /bookings/:id/payment-not-received':
      findBooking(id).paymentDisputedAt = inMinutes(0);
      return [200, findBooking(id)];
    case 'POST /bookings/:id/payment-received':
      findBooking(id).paymentReceivedAt = inMinutes(0);
      return [200, findBooking(id)];
    case 'POST /bookings/:id/rating':
    case 'POST /bookings/:id/boarding/otp':
      return [204];
    case 'POST /bookings/:id/boarding/qr':
    case 'POST /bookings/:id/boarding/qr/refresh':
      return [200, {token: 'qr-token', expiresAt: inMinutes(5)}];
    case 'POST /bookings/:id/boarding/otp/verify':
      return body.otp === '482107'
        ? setStatus(id, 'CHECKED_IN')
        : [400, {message: 'Incorrect OTP, 4 attempt(s) remaining'}];
    default: {
      const photo = route.match(/^\/users\/([^/]+)\/photo$/);
      if (method === 'GET' && photo) {
        const url = state.photos[photo[1]];
        return url ? [200, {url}] : [404, {message: 'No photo'}];
      }
      return [404, {message: `No endpoint matches ${method} ${path}`}];
    }
  }
};

export const resetBackend = () => {
  state = newState();
  calls = [];
  failures = {};
  global.fetch = jest.fn(async (url: any, options: any) => {
    const call: Call = {
      method: options.method,
      path: String(url).replace(/^https?:\/\/[^/]+\/api\/v1/, ''),
      // A photo upload is a form, not text.
      body:
        typeof options.body === 'string'
          ? JSON.parse(options.body)
          : options.body,
      token: options.headers.Authorization,
    };
    calls.push(call);
    const failure = failures[`${call.method} ${call.path}`];
    if (failure?.[0] === 0) {
      throw new TypeError('Network request failed');
    }
    let [status, data]: [number, unknown?] = failure
      ? [failure[0], {message: failure[1], code: failure[2]}]
      : respond(call);
    const open = /^\/(auth\/|college)/.test(call.path);
    if (!open && call.token !== `Bearer ${TOKEN}`) {
      [status, data] = [401, {message: 'Invalid or expired token'}];
    }
    return {
      ok: status < 400,
      status,
      text: async () => (data === undefined ? '' : JSON.stringify(data)),
    };
  }) as unknown as typeof fetch;
};
