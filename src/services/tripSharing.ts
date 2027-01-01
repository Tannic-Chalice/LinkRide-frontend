import {NativeModules} from 'react-native';

// Keeps the app running while the driver navigates elsewhere, so that the
// location watch goes on sending. Android shows a notification meanwhile.
export const startSharing = (): void => NativeModules.TripSharing?.start();

export const stopSharing = (): void => NativeModules.TripSharing?.stop();
