import React, {useState} from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Avatar from '../../components/Avatar';
import PrimaryButton from '../../components/PrimaryButton';
import SlideToConfirm from '../../components/SlideToConfirm';
import {StandInIcon} from '../../components/StandInIcons';
import TripMapScreen from '../../components/TripMapScreen';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {
  checkIn,
  countNotCheckedIn,
  finishRide,
  sendCheckInCode,
} from '../../services/jobs';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'TripStarted'>;

const CODE_LENGTH = 6;

export default function TripStartedScreen({navigation, route}: Props) {
  const {request} = route.params;

  const [checkedIn, setCheckedIn] = useState(request.status === 'CHECKED_IN');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  // Changing the key puts the slider back to its start.
  const [sliderKey, setSliderKey] = useState(0);

  const handleSendCode = async () => {
    setBusy(true);
    try {
      await sendCheckInCode(request.id);
      setCode('');
      setCodeSent(true);
    } catch (error: any) {
      Alert.alert('Could not create the code', error.message);
    }
    setBusy(false);
  };

  const handleCheckIn = async () => {
    if (code.length !== CODE_LENGTH) {
      Alert.alert('Enter the code', `The code has ${CODE_LENGTH} digits.`);
      return;
    }
    setBusy(true);
    try {
      await checkIn(request.id, code);
      setCheckedIn(true);
    } catch (error: any) {
      Alert.alert('Could not check in', error.message);
    }
    setBusy(false);
  };

  const resetSlider = () => setSliderKey(key => key + 1);

  const showFinishError = (error: any) => {
    Alert.alert('Could not finish the ride', error.message);
    resetSlider();
  };

  // TODO: the design has proof and payment screens between here and the rating.
  const finish = async () => {
    try {
      await finishRide(request.rideId);
    } catch (error) {
      showFinishError(error);
      return;
    }
    navigation.reset({
      index: 1,
      routes: [
        {name: 'Home'},
        {name: 'RateTrip', params: {name: request.name}},
      ],
    });
  };

  const handleFinish = async () => {
    let missing: number;
    try {
      missing = await countNotCheckedIn(request.rideId);
    } catch (error) {
      showFinishError(error);
      return;
    }
    if (missing === 0) {
      await finish();
      return;
    }
    Alert.alert(
      'Finish without everyone?',
      `${missing} ${
        missing === 1 ? 'rider has' : 'riders have'
      } not checked in and will be marked as a no-show.`,
      [
        {text: 'Go back', style: 'cancel', onPress: resetSlider},
        {text: 'Finish', style: 'destructive', onPress: finish},
      ],
      {cancelable: false},
    );
  };

  return (
    <TripMapScreen onBack={() => navigation.navigate('Home')}>
      <View style={styles.person}>
        <Avatar name={request.name} size={56} />
        <View style={styles.personText}>
          <Text accessibilityRole="header" style={styles.name}>
            {request.name}
          </Text>
          <Text style={styles.rating}>
            {checkedIn ? 'Checked in' : 'Not checked in yet'}
          </Text>
        </View>
      </View>
      <View style={styles.row}>
        <StandInIcon name="clock" size={22} />
        <View style={styles.rowText}>
          <Text style={styles.label}>Your travel time</Text>
          <Text style={styles.value}>
            {request.minutes === null ? '—' : `${request.minutes} minutes`}
          </Text>
        </View>
      </View>
      <View style={styles.row}>
        <StandInIcon name="pin" size={22} />
        <View style={styles.rowText}>
          <Text style={styles.label}>Pickup address</Text>
          <Text style={styles.value}>{request.pickup}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Call ${request.name}`}
          style={styles.call}
          onPress={() => showComingSoon('Voice call')}>
          <StandInIcon name="phone" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
      {!checkedIn && (
        <View style={styles.checkIn}>
          {codeSent && (
            <>
              <Text style={styles.label}>
                Enter the code that {request.name} received
              </Text>
              <TextInput
                accessibilityLabel="Check-in code"
                style={styles.code}
                value={code}
                onChangeText={value => setCode(value.replace(/\D/g, ''))}
                keyboardType="number-pad"
                maxLength={CODE_LENGTH}
              />
              <PrimaryButton
                label="Check in"
                disabled={busy}
                onPress={handleCheckIn}
              />
            </>
          )}
          <PrimaryButton
            label={codeSent ? 'Send a new code' : 'Send check-in code'}
            variant={codeSent ? 'white' : 'filled'}
            disabled={busy}
            onPress={handleSendCode}
          />
        </View>
      )}
      <Text style={styles.slideText}>Slide to finish the ride...</Text>
      <View style={styles.slider}>
        <SlideToConfirm
          key={sliderKey}
          label="Finish the ride"
          onConfirm={handleFinish}
        />
      </View>
    </TripMapScreen>
  );
}

const styles = StyleSheet.create({
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 26,
    marginHorizontal: 20,
  },
  personText: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  rating: {
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginLeft: 36,
    marginRight: 20,
  },
  rowText: {
    flex: 1,
    marginHorizontal: 14,
  },
  label: {
    fontFamily: fonts.form,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  call: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  checkIn: {
    gap: 10,
    marginTop: 20,
    marginHorizontal: 22,
  },
  code: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    letterSpacing: 6,
    color: colors.textPrimary,
  },
  slideText: {
    marginTop: 26,
    marginLeft: 24,
    fontFamily: fonts.form,
    fontSize: 17,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  slider: {
    marginTop: 12,
    marginHorizontal: 22,
  },
});
