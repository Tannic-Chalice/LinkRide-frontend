/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// These draw with native code that is not there in tests.
jest.mock('react-native-maps', () => {
  const React = require('react');
  const {View} = require('react-native');
  // What the camera was asked to show.
  const fitToCoordinates = jest.fn();
  const MapView = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({fitToCoordinates}));
    return React.createElement(View, props);
  });
  return {
    __esModule: true,
    fitToCoordinates,
    default: MapView,
    Marker: View,
    Polyline: View,
    PROVIDER_GOOGLE: 'google',
  };
});
jest.mock('react-native-camera-kit', () => ({
  Camera: require('react-native').View,
}));
jest.mock('@react-native-community/geolocation', () => ({
  getCurrentPosition: jest.fn(),
  watchPosition: jest.fn(() => 1),
  clearWatch: jest.fn(),
}));

jest.mock('react-native-image-crop-picker', () => ({
  openCamera: jest.fn(),
  openPicker: jest.fn(),
}));

jest.mock('@react-native-firebase/messaging', () => {
  const phone = {
    getToken: jest.fn(async () => 'phone-token'),
    deleteToken: jest.fn(async () => {}),
    onTokenRefresh: jest.fn(() => () => {}),
  };
  return () => phone;
});

// Tests run as iOS, where these only print a warning.
const {StatusBar} = require('react-native');
StatusBar.setTranslucent = () => {};
StatusBar.setBackgroundColor = () => {};

// Screens are tested as they look once their animations are over.
require('react-native').AccessibilityInfo.isReduceMotionEnabled.mockResolvedValue(
  true,
);
