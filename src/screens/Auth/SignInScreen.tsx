import React, {useState} from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import PrimaryButton from '../../components/PrimaryButton';
import {StandInIcon} from '../../components/StandInIcons';
import {SIGN_IN_TEXT} from '../../data/signInText';
import {RootStackParamList} from '../../navigation/types';
import {sendOtp} from '../../services/auth';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

const PHONE_PATTERN = /^[6-9]\d{9}$/;

export default function SignInScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const text = SIGN_IN_TEXT[route.params.language];
  const [phone, setPhone] = useState('');
  const [confirming, setConfirming] = useState(false);

  const handleSignIn = () => {
    if (PHONE_PATTERN.test(phone)) {
      setConfirming(true);
    } else {
      Alert.alert(
        'Check your phone number',
        'Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.',
      );
    }
  };

  const handleNext = async () => {
    setConfirming(false);
    try {
      await sendOtp(phone);
      navigation.navigate('Otp', {phone});
    } catch (error: any) {
      Alert.alert('Could not send the code', error.message);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {paddingTop: insets.top + 50, paddingBottom: insets.bottom + 30},
      ]}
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
        {text.welcome} <Text style={styles.brand}>LinkRide</Text>
      </Text>
      <Text style={styles.subtitle}>{text.subtitle}</Text>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>{text.phoneLabel}</Text>
        <TextInput
          accessibilityLabel="Phone number"
          style={styles.input}
          placeholder={text.phonePlaceholder}
          placeholderTextColor={colors.calendarLine}
          value={phone}
          onChangeText={value => setPhone(value.replace(/\D/g, ''))}
          keyboardType="phone-pad"
          maxLength={10}
        />
        <StandInIcon name="phone" size={20} color={colors.calendarLine} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.agree}>{text.agree}</Text>
        <Text style={[styles.agree, styles.terms]}>{text.terms}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Sign In"
          style={styles.signIn}
          onPress={handleSignIn}>
          <Text style={styles.signInText}>{text.signIn}</Text>
        </TouchableOpacity>
      </View>

      <Modal
        transparent
        statusBarTranslucent
        animationType="fade"
        visible={confirming}
        onRequestClose={() => setConfirming(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Sign In with phone number</Text>
            <Text style={styles.dialogPhone}>
              (+91) {phone.slice(0, 5)} {phone.slice(5)}
            </Text>
            <Text style={styles.dialogBody}>
              We will send the authentication code to the phone number you
              entered. Do you want to continue?
            </Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                style={styles.cancel}
                onPress={() => setConfirming(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton
                label="Next"
                style={styles.next}
                onPress={handleNext}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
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
  brand: {
    color: colors.primary,
  },
  subtitle: {
    fontFamily: fonts.heading,
    fontSize: 14,
    lineHeight: 24,
    color: colors.placeholder,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    marginTop: 38,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  fieldLabel: {
    position: 'absolute',
    top: -11,
    left: 20,
    paddingHorizontal: 9,
    fontFamily: fonts.heading,
    fontSize: 12,
    lineHeight: 20,
    color: colors.black,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    height: 50,
    padding: 0,
    fontFamily: fonts.heading,
    fontSize: 16,
    color: colors.black,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 40,
  },
  agree: {
    textAlign: 'center',
    fontFamily: fonts.heading,
    fontSize: 12,
    lineHeight: 20,
    color: colors.placeholder,
  },
  terms: {
    fontFamily: fonts.headingSemiBold,
  },
  signIn: {
    height: 52,
    marginTop: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  signInText: {
    fontFamily: fonts.heading,
    fontSize: 16,
    lineHeight: 26,
    color: colors.white,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: colors.heroOverlay,
  },
  dialog: {
    padding: 28,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  dialogTitle: {
    textAlign: 'center',
    fontFamily: fonts.heading,
    fontSize: 16,
    lineHeight: 24,
    color: colors.placeholder,
  },
  dialogPhone: {
    marginTop: 10,
    textAlign: 'center',
    fontFamily: fonts.headingSemiBold,
    fontSize: 20,
    lineHeight: 30,
    color: colors.black,
  },
  dialogBody: {
    marginTop: 18,
    textAlign: 'center',
    fontFamily: fonts.heading,
    fontSize: 14,
    lineHeight: 21,
    color: colors.placeholder,
  },
  dialogActions: {
    flexDirection: 'row',
    marginTop: 28,
  },
  cancel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontFamily: fonts.headingMedium,
    fontSize: 16,
    color: colors.primary,
  },
  next: {
    flex: 1,
  },
});
