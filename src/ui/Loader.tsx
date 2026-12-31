import {NativeModules, requireNativeComponent, ViewProps} from 'react-native';

// The animations are Android drawables, see tools/make-loaders.js.
const Loader = requireNativeComponent<
  ViewProps & {animation: 'loading' | 'spinner'}
>('LinkRideLoader');

// Takes away the splash that has been up since the app was opened.
export const hideSplash = () => NativeModules.Splash?.hide();

export default Loader;
