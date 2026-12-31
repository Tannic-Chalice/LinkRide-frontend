import {NativeModules} from 'react-native';

// Takes away the splash that has been up since the app was opened. The splash
// is an Android drawable, see tools/make-loaders.js.
export const hideSplash = () => NativeModules.Splash?.hide();
