import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import AllowLocationScreen from '../screens/Auth/AllowLocationScreen';
import LanguageScreen from '../screens/Auth/LanguageScreen';
import OtpScreen from '../screens/Auth/OtpScreen';
import SignInScreen from '../screens/Auth/SignInScreen';
import WelcomeScreen from '../screens/Auth/WelcomeScreen';
import ChatScreen from '../screens/Chat/ChatScreen';
import ChatsScreen from '../screens/Chat/ChatsScreen';
import RecentCallsScreen from '../screens/Chat/RecentCallsScreen';
import PayAmountScreen from '../screens/Payment/PayAmountScreen';
import PaymentDetailsScreen from '../screens/Payment/PaymentDetailsScreen';
import PaymentDoneScreen from '../screens/Payment/PaymentDoneScreen';
import PayPinScreen from '../screens/Payment/PayPinScreen';
import ReceiptScreen from '../screens/Payment/ReceiptScreen';
import RateTripScreen from '../screens/Trip/RateTripScreen';
import StartTripScreen from '../screens/Trip/StartTripScreen';
import TripStartedScreen from '../screens/Trip/TripStartedScreen';
import NewExpenseScreen from '../screens/Dashboard/NewExpenseScreen';
import AddAddressScreen from '../screens/Profile/AddAddressScreen';
import AllTripsScreen from '../screens/Dashboard/AllTripsScreen';
import ExpensesScreen from '../screens/Dashboard/ExpensesScreen';
import JobsScreen from '../screens/Dashboard/JobsScreen';
import LedgerScreen from '../screens/Dashboard/LedgerScreen';
import NotificationsScreen from '../screens/Dashboard/NotificationsScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import NewTripDateScreen from '../screens/NewTrip/NewTripDateScreen';
import NewTripLocationScreen from '../screens/NewTrip/NewTripLocationScreen';
import NewTripPreferencesScreen from '../screens/NewTrip/NewTripPreferencesScreen';
import SearchingRidersScreen from '../screens/NewTrip/SearchingRidersScreen';
import AboutScreen from '../screens/Profile/AboutScreen';
import AddressesScreen from '../screens/Profile/AddressesScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import StatusScreen from '../screens/Profile/StatusScreen';
import SignupScreen from '../screens/SignupScreen';
import ScannerScreen from '../screens/Wallet/ScannerScreen';
import TransactionsScreen from '../screens/Wallet/TransactionsScreen';
import WalletScreen from '../screens/Wallet/WalletScreen';
import {USE_DUMMY_AUTH} from '../services/api';
import {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AuthNavigator() {
  // Phone sign-in has no backend yet, so real sign-in still uses email.
  return (
    <Stack.Navigator
      initialRouteName={USE_DUMMY_AUTH ? 'Welcome' : 'Login'}
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="NewTripLocation" component={NewTripLocationScreen} />
      <Stack.Screen name="NewTripDate" component={NewTripDateScreen} />
      <Stack.Screen
        name="NewTripPreferences"
        component={NewTripPreferencesScreen}
      />
      <Stack.Screen name="SearchingRiders" component={SearchingRidersScreen} />
      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{animation: 'none'}}
      />
      <Stack.Screen name="Transactions" component={TransactionsScreen} />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{animation: 'none'}}
      />
      <Stack.Screen name="Status" component={StatusScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="AllTrips" component={AllTripsScreen} />
      <Stack.Screen name="Expenses" component={ExpensesScreen} />
      <Stack.Screen name="Jobs" component={JobsScreen} />
      <Stack.Screen name="Ledger" component={LedgerScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="Scanner" component={ScannerScreen} />
      <Stack.Screen name="AllowLocation" component={AllowLocationScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="RecentCalls" component={RecentCallsScreen} />
      <Stack.Screen name="PayAmount" component={PayAmountScreen} />
      <Stack.Screen name="PaymentDetails" component={PaymentDetailsScreen} />
      <Stack.Screen name="PaymentDone" component={PaymentDoneScreen} />
      <Stack.Screen name="PayPin" component={PayPinScreen} />
      <Stack.Screen name="Receipt" component={ReceiptScreen} />
      <Stack.Screen name="RateTrip" component={RateTripScreen} />
      <Stack.Screen name="StartTrip" component={StartTripScreen} />
      <Stack.Screen name="TripStarted" component={TripStartedScreen} />
      <Stack.Screen name="NewExpense" component={NewExpenseScreen} />
      <Stack.Screen name="AddAddress" component={AddAddressScreen} />
      <Stack.Screen
        name="Chats"
        component={ChatsScreen}
        options={{animation: 'none'}}
      />
    </Stack.Navigator>
  );
}
