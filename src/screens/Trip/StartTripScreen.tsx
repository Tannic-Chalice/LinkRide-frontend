import React, {useState} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Avatar from '../../components/Avatar';
import PrimaryButton from '../../components/PrimaryButton';
import TripMapScreen from '../../components/TripMapScreen';
import {RootStackParamList} from '../../navigation/types';
import {acceptRideRequest, startRide} from '../../services/jobs';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'StartTrip'>;

export default function StartTripScreen({navigation, route}: Props) {
  const {request} = route.params;
  const [busy, setBusy] = useState(false);
  const details = [
    ['Going to', request.destination],
    ['Call', request.phone ?? 'After you accept'],
    [
      'Distance',
      request.distanceKm === null ? '—' : `${request.distanceKm} Km`,
    ],
    [
      'Travel Time',
      request.minutes === null ? '—' : `${request.minutes} minutes`,
    ],
  ];

  const run = async (action: () => Promise<void>, onDone: () => void) => {
    setBusy(true);
    try {
      await action();
      onDone();
    } catch (error: any) {
      Alert.alert('Something went wrong', error.message);
      setBusy(false);
    }
  };

  const openTrip = () =>
    navigation.replace('TripStarted', {
      request: {...request, rideStarted: true},
    });

  let action = {label: 'Open trip', onPress: openTrip};
  if (request.status === 'PENDING') {
    action = {
      label: 'Accept',
      onPress: () =>
        run(() => acceptRideRequest(request.id), navigation.goBack),
    };
  } else if (!request.rideStarted) {
    action = {
      label: 'Start trip',
      onPress: () =>
        Alert.alert(
          'Start the trip?',
          'This starts it for everyone you accepted. Requests you have not accepted will expire.',
          [
            {text: 'Not yet', style: 'cancel'},
            {
              text: 'Start',
              onPress: () => run(() => startRide(request.rideId), openTrip),
            },
          ],
        ),
    };
  }

  return (
    <TripMapScreen onBack={navigation.goBack}>
      <View style={styles.avatar}>
        <Avatar name={request.name} size={66} />
      </View>
      <Text accessibilityRole="header" style={styles.name}>
        {request.name}
      </Text>
      <View style={styles.card}>
        {details.map(([label, value]) => (
          <View key={label} style={styles.detail}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back to Jobs"
        style={styles.cancel}
        onPress={navigation.goBack}>
        <Text style={styles.cancelText}>Back to Jobs</Text>
      </TouchableOpacity>
      <PrimaryButton
        label={action.label}
        disabled={busy}
        style={styles.confirm}
        onPress={action.onPress}
      />
    </TripMapScreen>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignSelf: 'center',
    marginTop: -33,
  },
  name: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.black,
  },
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    marginTop: 10,
    marginHorizontal: 8,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
  },
  detail: {
    width: '50%',
    alignItems: 'center',
  },
  label: {
    fontFamily: fonts.formMedium,
    fontSize: 17,
    lineHeight: 23,
    color: colors.black,
  },
  value: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.black,
  },
  cancel: {
    height: 46,
    marginTop: 14,
    marginHorizontal: 45,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  cancelText: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    color: colors.required,
  },
  confirm: {
    height: 46,
    marginTop: 10,
    marginHorizontal: 45,
  },
});
