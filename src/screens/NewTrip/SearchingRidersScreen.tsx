import React, {useEffect, useState} from 'react';
import {
  BackHandler,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import GoogleLogo from '../../assets/images/NewTrip/google.svg';
import Ring1 from '../../assets/images/NewTrip/ring1.svg';
import Ring2 from '../../assets/images/NewTrip/ring2.svg';
import Ring3 from '../../assets/images/NewTrip/ring3.svg';
import Ring4 from '../../assets/images/NewTrip/ring4.svg';
import {RootStackParamList} from '../../navigation/types';
import {PostedTrip, postTrip} from '../../services/trips';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchingRiders'>;

const RINGS = [Ring1, Ring2, Ring3, Ring4];

// The design is eight frames, 0.8s apart: the rings grow twice, and the
// "Wait" message shows during the second round.
export const STEP_MS = 800;
export const STEP_COUNT = 8;
const WAIT_DOTS = ['.', '..', '...', '.'];

export default function SearchingRidersScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {trip} = route.params;
  const [step, setStep] = useState(0);
  const [posted, setPosted] = useState<PostedTrip | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    postTrip(trip)
      .then(result => mounted && setPosted(result))
      .catch(e => mounted && setError(e.message));
    return () => {
      mounted = false;
    };
  }, [trip]);

  // Play the animation once, then keep looping until the backend replies.
  const finished = step >= STEP_COUNT && (posted !== null || error !== '');
  useEffect(() => {
    if (finished) {
      return;
    }
    const timer = setInterval(() => setStep(s => s + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [finished]);

  // Going back to the form would let the same trip be posted twice, so Back only
  // returns there after a failure.
  useEffect(() => {
    if (error) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (posted) {
          navigation.navigate('Home');
        }
        return true;
      },
    );
    return () => subscription.remove();
  }, [error, navigation, posted]);

  const ringCount = finished ? 1 : (step % RINGS.length) + 1;

  let message: {title: string; body: string} | null = null;
  if (finished) {
    if (error) {
      message = {title: 'Could not post your trip', body: error};
    } else if (posted?.searchable) {
      message = {
        title:
          posted.rides === 1 ? 'Trip posted' : `${posted.rides} trips posted`,
        body: 'Riders who ask to join will appear in Jobs',
      };
    } else {
      message = {
        title: 'Trip posted without a route',
        body: 'No route was found, so riders cannot find it. Cancel it in All Trips and try other places.',
      };
    }
  } else if (step >= RINGS.length) {
    message = {
      title: `Wait${WAIT_DOTS[step % WAIT_DOTS.length]}`,
      body: 'There is something for you',
    };
  }

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.grabber} />
      <Text accessibilityRole="header" style={styles.title}>
        Searching for Riders
      </Text>
      <Text style={styles.subtitle}>
        Hold on, let’s search for available riders{'\n'}for your location
      </Text>
      <View style={styles.google}>
        <GoogleLogo />
      </View>

      <View pointerEvents="none" style={styles.rings}>
        {RINGS.slice(0, ringCount).map((Ring, index) => (
          <View key={index} style={styles.ring}>
            <Ring />
          </View>
        ))}
      </View>

      {message && (
        <View accessibilityLiveRegion="polite" style={styles.message}>
          <Text style={styles.messageTitle}>{message.title}</Text>
          <Text style={styles.messageBody}>{message.body}</Text>
        </View>
      )}

      {finished && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={error ? 'Change trip' : 'Back to Home'}
          style={[styles.home, {bottom: insets.bottom + 76}]}
          onPress={() =>
            error ? navigation.goBack() : navigation.navigate('Home')
          }>
          <Text style={styles.homeText}>
            {error ? 'Change trip' : 'Back to Home'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  grabber: {
    alignSelf: 'center',
    width: 58,
    height: 6,
    marginTop: 11,
    borderRadius: 5,
    backgroundColor: colors.grabber,
  },
  title: {
    marginTop: 16,
    marginLeft: 24,
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.black,
  },
  subtitle: {
    marginTop: 9,
    marginLeft: 24,
    fontFamily: fonts.form,
    fontSize: 14,
    lineHeight: 17,
    color: colors.subtitle,
  },
  google: {
    marginTop: 14,
    marginLeft: 24,
  },
  rings: {
    ...StyleSheet.absoluteFillObject,
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    alignItems: 'center',
    marginTop: 68,
    marginHorizontal: 24,
  },
  messageTitle: {
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.waitText,
  },
  messageBody: {
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 20,
    lineHeight: 24,
    color: colors.waitText,
  },
  home: {
    position: 'absolute',
    left: 38,
    right: 38,
    height: 55,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  homeText: {
    fontFamily: fonts.form,
    fontSize: 16,
    color: colors.white,
  },
});
