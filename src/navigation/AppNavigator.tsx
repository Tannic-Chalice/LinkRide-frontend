import React, {useEffect, useState} from 'react';
import {AppState, View} from 'react-native';
import {
  createNavigationContainerRef,
  InitialState,
  NavigationContainer,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {
  AddCarScreen,
  CarInReviewScreen,
  CarRejectedScreen,
} from '../features/drive/carScreens';
import {
  CodeLockedScreen,
  EnterCodeScreen,
  ShowQrScreen,
  WhosAboardScreen,
} from '../features/drive/boardingScreens';
import CollectPaymentScreen from '../features/drive/CollectPaymentScreen';
import DriverHomeScreen from '../features/drive/DriverHomeScreen';
import DrivingScreen, {NoShowScreen} from '../features/drive/DrivingScreen';
import {
  FindPlaceScreen,
  RideOptionsScreen,
} from '../features/drive/optionScreens';
import PublishRideScreen, {
  OffCampusScreen,
  RidePublishedScreen,
} from '../features/drive/PublishRideScreen';
import RideRequestsScreen from '../features/drive/RideRequestsScreen';
import TripDetailsScreen, {
  CancelMyRideScreen,
  RemoveRiderScreen,
} from '../features/drive/TripDetailsScreen';
import HomeScreen from '../features/find/HomeScreen';
import PickTimeScreen from '../features/find/PickTimeScreen';
import RideDetailsScreen from '../features/find/RideDetailsScreen';
import RideListScreen from '../features/find/RideListScreen';
import SearchOptionsScreen from '../features/find/SearchOptionsScreen';
import WhereToScreen from '../features/find/WhereToScreen';
import ArrivedScreen from '../features/ride/ArrivedScreen';
import CancelBookingScreen from '../features/ride/CancelBookingScreen';
import FinishingRideScreen from '../features/ride/FinishingRideScreen';
import InRideScreen, {ShareTripScreen} from '../features/ride/InRideScreen';
import OnTheWayScreen, {
  DriverArrivedScreen,
  NotMovingYetScreen,
} from '../features/ride/OnTheWayScreen';
import PastRideScreen from '../features/ride/PastRideScreen';
import RateScreen from '../features/ride/RateScreen';
import {
  MarkedNoShowScreen,
  RequestExpiredScreen,
  RequestSentScreen,
  RideCancelledScreen,
  SeatConfirmedScreen,
  SeatDeclinedScreen,
  WaitingForReplyScreen,
} from '../features/ride/requestScreens';
import ScanCodeScreen, {
  CheckedInScreen,
  CodeEmailedScreen,
} from '../features/ride/ScanCodeScreen';
import LogInScreen from '../features/start/LogInScreen';
import {
  AccountPausedScreen,
  AllowLocationScreen,
  AllowNotificationsScreen,
  CheckEmailScreen,
  ContactAdminScreen,
  EmailResentScreen,
  ForgotPasswordScreen,
  ResetSentScreen,
} from '../features/start/messages';
import SignUpScreen from '../features/start/SignUpScreen';
import TermsScreen from '../features/start/TermsScreen';
import UpdateScreen from '../features/start/UpdateScreen';
import WelcomeScreen from '../features/start/WelcomeScreen';
import EditPlaceScreen from '../features/stuff/EditPlaceScreen';
import MeScreen from '../features/stuff/MeScreen';
import MyDetailsScreen from '../features/stuff/MyDetailsScreen';
import DeleteAccountScreen from '../features/stuff/DeleteAccountScreen';
import TrustedContactScreen from '../features/stuff/TrustedContactScreen';
import NotificationsScreen, {
  NotificationSettingsScreen,
} from '../features/stuff/NotificationsScreen';
import ReorderPlacesScreen from '../features/stuff/ReorderPlacesScreen';
import ReportScreen, {ReportSentScreen} from '../features/stuff/ReportScreen';
import SavedPlacesScreen, {
  DeletePlaceScreen,
  PlacesFullScreen,
} from '../features/stuff/SavedPlacesScreen';
import TripsScreen from '../features/stuff/TripsScreen';
import {
  AddMoneyScreen,
  GetMoneyScreen,
  SendMoneyScreen,
  WalletScreen,
} from '../features/stuff/walletScreens';
import {
  setAccountPausedHandler,
  setSessionExpiredHandler,
} from '../services/api';
import {restore} from '../services/cache';
import {getAuthData} from '../services/storage';
import {checkForUpdate} from '../services/update';
import {loadMode} from '../state/mode';
import {hideSplash} from '../ui/Loader';
import {colors} from '../ui/theme';
import {Routes} from './routes';
import {findLiveTrip, TripTarget} from '../utils/liveTrip';

const Stack = createNativeStackNavigator<Routes>();
const navigationRef = createNavigationContainerRef<Routes>();

const startOver = (name: 'LogIn' | 'AccountPaused') => {
  if (navigationRef.isReady()) {
    navigationRef.resetRoot({index: 0, routes: [{name}]});
  }
};

// Opening never waits longer than this to learn of a live trip.
const TRIP_WAIT_MS = 2000;

const DRIVER_TRIPS = ['Driving', 'CollectPayment', 'TripDetails'];

// Home stays underneath a trip, so that Back always gets out of it.
const stack = (driving: boolean, trip?: TripTarget): InitialState => {
  const routes: InitialState['routes'] = [
    {name: 'Home'},
    ...(driving || (trip && DRIVER_TRIPS.includes(trip.name))
      ? [{name: 'DriverHome'}]
      : []),
    ...(trip ? [trip] : []),
  ];
  return {index: routes.length - 1, routes};
};

// Moves to the trip, but never pulls someone off a screen other than Home.
const openTrip = (trip: TripTarget | undefined) => {
  if (!trip || !navigationRef.isReady()) {
    return;
  }
  const here = navigationRef.getCurrentRoute()?.name;
  if (here !== 'Home' && here !== 'DriverHome') {
    return;
  }
  // TypeScript cannot match a name chosen elsewhere to its params.
  const go = navigationRef.navigate as unknown as (
    name: string,
    params?: object,
  ) => void;
  if (here === 'Home' && DRIVER_TRIPS.includes(trip.name)) {
    go('DriverHome');
  }
  go(trip.name, trip.params);
};

// Someone who is logged in goes straight to their live trip, or else to the side
// of the app they used last.
const firstScreens = async (): Promise<InitialState> => {
  const auth = await getAuthData();
  if (!auth?.accessToken) {
    return {routes: [{name: 'Welcome'}]};
  }
  await restore();
  const driving = (await loadMode()) === 'driving';
  const asked = findLiveTrip();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const answer = await Promise.race([
    asked.then(trip => ({trip})),
    new Promise<undefined>(done => {
      timer = setTimeout(() => done(undefined), TRIP_WAIT_MS);
    }),
  ]);
  clearTimeout(timer);
  if (!answer) {
    // Too slow to wait for; move there when it arrives, if still on Home.
    asked.then(openTrip);
  }
  return stack(driving, answer?.trip);
};

// Asks once each time the app opens.
const onReady = async () => {
  hideSplash();
  const update = await checkForUpdate();
  if (update && navigationRef.isReady()) {
    navigationRef.navigate('Update', update);
  }
};

const AppNavigator = () => {
  const [initialState, setInitialState] = useState<InitialState>();

  useEffect(() => {
    firstScreens().then(setInitialState);
    setSessionExpiredHandler(() => startOver('LogIn'));
    setAccountPausedHandler(() => startOver('AccountPaused'));
    const front = AppState.addEventListener('change', next => {
      const here =
        navigationRef.isReady() && navigationRef.getCurrentRoute()?.name;
      if (next === 'active' && (here === 'Home' || here === 'DriverHome')) {
        findLiveTrip().then(openTrip);
      }
    });
    return () => {
      front.remove();
      setSessionExpiredHandler(() => {});
      setAccountPausedHandler(() => {});
    };
  }, []);

  if (!initialState) {
    return <View style={{flex: 1, backgroundColor: colors.blue}} />;
  }
  const tab = {animation: 'none'} as const;
  return (
    <NavigationContainer
      ref={navigationRef}
      initialState={initialState}
      onReady={onReady}>
      <Stack.Navigator
        screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Update" component={UpdateScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="CheckEmail" component={CheckEmailScreen} />
        <Stack.Screen name="EmailResent" component={EmailResentScreen} />
        <Stack.Screen name="LogIn" component={LogInScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ResetSent" component={ResetSentScreen} />
        <Stack.Screen name="AccountPaused" component={AccountPausedScreen} />
        <Stack.Screen name="ContactAdmin" component={ContactAdminScreen} />
        <Stack.Screen name="AllowLocation" component={AllowLocationScreen} />
        <Stack.Screen
          name="AllowNotifications"
          component={AllowNotificationsScreen}
        />

        <Stack.Screen name="Home" component={HomeScreen} options={tab} />
        <Stack.Screen name="WhereTo" component={WhereToScreen} />
        <Stack.Screen name="PickTime" component={PickTimeScreen} />
        <Stack.Screen name="SearchOptions" component={SearchOptionsScreen} />
        <Stack.Screen name="RideList" component={RideListScreen} />
        <Stack.Screen name="RideDetails" component={RideDetailsScreen} />

        <Stack.Screen name="RequestSent" component={RequestSentScreen} />
        <Stack.Screen
          name="WaitingForReply"
          component={WaitingForReplyScreen}
        />
        <Stack.Screen name="SeatConfirmed" component={SeatConfirmedScreen} />
        <Stack.Screen name="SeatDeclined" component={SeatDeclinedScreen} />
        <Stack.Screen name="RequestExpired" component={RequestExpiredScreen} />
        <Stack.Screen name="RideCancelled" component={RideCancelledScreen} />
        <Stack.Screen name="MarkedNoShow" component={MarkedNoShowScreen} />
        <Stack.Screen name="CancelBooking" component={CancelBookingScreen} />
        <Stack.Screen name="OnTheWay" component={OnTheWayScreen} />
        <Stack.Screen name="DriverArrived" component={DriverArrivedScreen} />
        <Stack.Screen name="NotMovingYet" component={NotMovingYetScreen} />
        <Stack.Screen name="ScanCode" component={ScanCodeScreen} />
        <Stack.Screen name="CodeEmailed" component={CodeEmailedScreen} />
        <Stack.Screen name="CheckedIn" component={CheckedInScreen} />
        <Stack.Screen name="InRide" component={InRideScreen} />
        <Stack.Screen name="ShareTrip" component={ShareTripScreen} />
        <Stack.Screen name="Arrived" component={ArrivedScreen} />
        <Stack.Screen name="PastRide" component={PastRideScreen} />
        <Stack.Screen name="FinishingRide" component={FinishingRideScreen} />
        <Stack.Screen
          name="Rate"
          component={RateScreen}
          // Each rider gets a fresh screen, without the last one's stars.
          getId={({params}) => params.bookingId}
        />

        <Stack.Screen name="Trips" component={TripsScreen} options={tab} />
        <Stack.Screen name="Wallet" component={WalletScreen} options={tab} />
        <Stack.Screen name="AddMoney" component={AddMoneyScreen} />
        <Stack.Screen name="SendMoney" component={SendMoneyScreen} />
        <Stack.Screen name="GetMoney" component={GetMoneyScreen} />
        <Stack.Screen name="Me" component={MeScreen} options={tab} />
        <Stack.Screen name="MyDetails" component={MyDetailsScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        <Stack.Screen name="TrustedContact" component={TrustedContactScreen} />
        <Stack.Screen name="SavedPlaces" component={SavedPlacesScreen} />
        <Stack.Screen name="EditPlace" component={EditPlaceScreen} />
        <Stack.Screen name="ReorderPlaces" component={ReorderPlacesScreen} />
        <Stack.Screen name="DeletePlace" component={DeletePlaceScreen} />
        <Stack.Screen name="PlacesFull" component={PlacesFullScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen
          name="NotificationSettings"
          component={NotificationSettingsScreen}
        />
        <Stack.Screen name="Report" component={ReportScreen} />
        <Stack.Screen name="ReportSent" component={ReportSentScreen} />

        <Stack.Screen name="AddCar" component={AddCarScreen} />
        <Stack.Screen name="CarInReview" component={CarInReviewScreen} />
        <Stack.Screen name="CarRejected" component={CarRejectedScreen} />
        <Stack.Screen
          name="DriverHome"
          component={DriverHomeScreen}
          options={tab}
        />
        <Stack.Screen name="PublishRide" component={PublishRideScreen} />
        <Stack.Screen name="RideOptions" component={RideOptionsScreen} />
        <Stack.Screen name="FindPlace" component={FindPlaceScreen} />
        <Stack.Screen name="OffCampus" component={OffCampusScreen} />
        <Stack.Screen name="RidePublished" component={RidePublishedScreen} />
        <Stack.Screen name="RideRequests" component={RideRequestsScreen} />
        <Stack.Screen name="TripDetails" component={TripDetailsScreen} />
        <Stack.Screen name="WhosAboard" component={WhosAboardScreen} />
        <Stack.Screen name="ShowQr" component={ShowQrScreen} />
        <Stack.Screen name="EnterCode" component={EnterCodeScreen} />
        <Stack.Screen name="CodeLocked" component={CodeLockedScreen} />
        <Stack.Screen name="CancelMyRide" component={CancelMyRideScreen} />
        <Stack.Screen name="RemoveRider" component={RemoveRiderScreen} />
        <Stack.Screen name="Driving" component={DrivingScreen} />
        <Stack.Screen name="NoShow" component={NoShowScreen} />
        <Stack.Screen name="CollectPayment" component={CollectPaymentScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
