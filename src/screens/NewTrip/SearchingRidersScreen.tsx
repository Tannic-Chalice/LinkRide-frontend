import React, {useEffect, useState} from 'react';
import {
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
import {RideRequest} from '../../services/jobs';
import {findRiders} from '../../services/trips';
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
  const [riders, setRiders] = useState<RideRequest[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    findRiders(trip)
      .then(result => mounted && setRiders(result))
      .catch(() => mounted && setFailed(true));
    return () => {
      mounted = false;
    };
  }, [trip]);

  // Play the animation once, then keep looping until the search returns.
  const finished = step >= STEP_COUNT && (riders !== null || failed);
  useEffect(() => {
    if (finished) {
      return;
    }
    const timer = setInterval(() => setStep(s => s + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [finished]);

  const ringCount = finished ? 1 : (step % RINGS.length) + 1;

  const count = riders?.length ?? 0;
  // TODO: open Matched Opportunities once its design is available.
  const next =
    count > 0
      ? ({label: 'View Riders', screen: 'Jobs'} as const)
      : ({label: 'Back to Home', screen: 'Home'} as const);

  let message: {title: string; body: string} | null = null;
  if (finished) {
    if (failed) {
      message = {title: 'Search failed', body: 'Please try again later'};
    } else if (count > 0) {
      message = {
        title: `${count} ${count === 1 ? 'rider' : 'riders'} found`,
        body: 'They need a ride near you',
      };
    } else {
      message = {title: 'No riders found yet', body: 'Please check back later'};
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
          accessibilityLabel={next.label}
          style={[styles.home, {bottom: insets.bottom + 76}]}
          onPress={() => navigation.navigate(next.screen)}>
          <Text style={styles.homeText}>{next.label}</Text>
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
  },
  messageTitle: {
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.waitText,
  },
  messageBody: {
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
