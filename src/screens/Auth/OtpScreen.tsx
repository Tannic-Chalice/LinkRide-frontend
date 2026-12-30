import React, {useEffect, useState} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import PrimaryButton from '../../components/PrimaryButton';
import {RootStackParamList} from '../../navigation/types';
import {USE_DUMMY_AUTH} from '../../services/api';
import {sendOtp, verifyOtp} from '../../services/auth';
import {saveAuthData} from '../../services/storage';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Otp'>;

const CODE_LENGTH = 4;
const RESEND_SECONDS = 30;

export default function OtpScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {phone} = route.params;
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (seconds === 0) {
      return;
    }
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const handleNext = async () => {
    if (code.length < CODE_LENGTH) {
      Alert.alert('Enter the code', `The code has ${CODE_LENGTH} digits.`);
      return;
    }
    setChecking(true);
    try {
      const data = await verifyOtp(phone, code);
      await saveAuthData(data.accessToken, data.refreshToken, data.user);
      navigation.reset({index: 0, routes: [{name: 'AllowLocation'}]});
    } catch (error: any) {
      Alert.alert('Could not sign in', error.message);
      setChecking(false);
    }
  };

  const handleResend = async () => {
    try {
      await sendOtp(phone);
      setCode('');
      setSeconds(RESEND_SECONDS);
    } catch (error: any) {
      Alert.alert('Could not send the code', error.message);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, {paddingTop: insets.top + 50}]}
      keyboardShouldPersistTaps="handled">
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <Image
        source={require('../../assets/images/logo.png')}
        style={styles.logo}
      />
      <Text accessibilityRole="header" style={styles.title}>
        Enter <Text style={styles.accent}>OTP</Text>
      </Text>
      <Text style={styles.subtitle}>
        Please enter the {CODE_LENGTH} digit OTP Code sent on +91
        {phone.slice(0, 2)}******{phone.slice(-2)}.
      </Text>
      {USE_DUMMY_AUTH && (
        <Text style={styles.testNote}>
          Test mode: no SMS is sent. Enter any {CODE_LENGTH} digits.
        </Text>
      )}

      <View style={styles.boxes}>
        {Array.from({length: CODE_LENGTH}, (_, index) => (
          <View
            key={index}
            style={[styles.box, index === code.length && styles.boxActive]}>
            <Text style={styles.digit}>{code[index] ?? ''}</Text>
          </View>
        ))}
        {/* One invisible field covers the boxes and takes the typing. */}
        <TextInput
          accessibilityLabel="OTP code"
          style={styles.input}
          value={code}
          onChangeText={value => setCode(value.replace(/\D/g, ''))}
          keyboardType="number-pad"
          autoComplete="sms-otp"
          maxLength={CODE_LENGTH}
          caretHidden
          autoFocus
        />
      </View>

      <PrimaryButton
        label="NEXT"
        disabled={checking}
        style={styles.next}
        onPress={handleNext}
      />
      <Text style={styles.resend}>
        Didn’t receive the code?{' '}
        {seconds > 0 ? (
          <Text style={styles.resendAction}>Resend ({seconds}s)</Text>
        ) : (
          <Text
            accessibilityRole="button"
            style={styles.resendAction}
            onPress={handleResend}>
            Resend
          </Text>
        )}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  logo: {
    width: 64,
    height: 64,
  },
  title: {
    marginTop: 14,
    fontFamily: fonts.headingBold,
    fontSize: 28,
    lineHeight: 42,
    color: colors.textBody,
  },
  accent: {
    color: colors.primary,
  },
  subtitle: {
    fontFamily: fonts.heading,
    fontSize: 14,
    lineHeight: 21,
    color: colors.placeholder,
  },
  testNote: {
    marginTop: 8,
    fontFamily: fonts.headingMedium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.primary,
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginTop: 30,
  },
  box: {
    width: 58,
    height: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.primary,
  },
  digit: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 32,
    lineHeight: 42,
    color: colors.black,
    includeFontPadding: false,
  },
  input: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
  },
  next: {
    marginTop: 30,
  },
  resend: {
    marginTop: 18,
    textAlign: 'center',
    fontFamily: fonts.heading,
    fontSize: 12,
    lineHeight: 20,
    color: colors.black,
  },
  resendAction: {
    fontFamily: fonts.headingSemiBold,
    color: colors.primary,
  },
});
