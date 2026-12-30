import React, {useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import GradientScreen from '../../components/GradientScreen';
import KeyPad from '../../components/KeyPad';
import PrimaryButton from '../../components/PrimaryButton';
import {showPaymentDone} from '../../navigation/showPaymentDone';
import {RootStackParamList} from '../../navigation/types';
import {pay} from '../../services/wallet';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PayPin'>;

const PIN_LENGTH = 4;

// PLACEHOLDER: a practice PIN page. Any digits work, and they are never saved
// or sent. Real UPI payments must use the bank's own PIN page instead.
export default function PayPinScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {payee, amount, account} = route.params;
  const [pin, setPin] = useState('');
  const [paying, setPaying] = useState(false);

  const handlePay = async () => {
    if (pin.length < PIN_LENGTH) {
      Alert.alert('Enter the PIN', `Type any ${PIN_LENGTH} digits.`);
      return;
    }
    setPaying(true);
    try {
      showPaymentDone(navigation, await pay(payee, amount, account));
    } catch (error: any) {
      Alert.alert('Payment failed', error.message);
      setPin('');
      setPaying(false);
    }
  };

  return (
    <GradientScreen>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.account}>
          {account.name}
        </Text>
        <View style={styles.row}>
          <Text style={styles.label}>To:</Text>
          <Text style={styles.value}>{payee.name}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Sending:</Text>
          <Text style={styles.value}>Rs {amount}</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.prompt}>Enter {PIN_LENGTH}-Digit PIN</Text>
        <View
          accessible
          accessibilityLabel={`${pin.length} of ${PIN_LENGTH} digits entered`}
          style={styles.boxes}>
          {Array.from({length: PIN_LENGTH}, (_, index) => (
            <View key={index} style={styles.box}>
              {index < pin.length && <View style={styles.dot} />}
            </View>
          ))}
        </View>
        <Text style={styles.note}>
          Test mode: type any {PIN_LENGTH} digits. Never enter your real UPI PIN
          here.
        </Text>
      </ScrollView>
      <View style={[styles.footer, {paddingBottom: insets.bottom + 20}]}>
        <KeyPad
          onDigit={digit =>
            setPin(current => (current + digit).slice(0, PIN_LENGTH))
          }
          onDelete={() => setPin(current => current.slice(0, -1))}
        />
        <PrimaryButton
          label="Pay"
          disabled={paying}
          style={styles.pay}
          onPress={handlePay}
        />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 30,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  account: {
    fontFamily: fonts.formSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.black,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.balance,
  },
  value: {
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textTertiary,
  },
  body: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  prompt: {
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.black,
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  box: {
    width: 58,
    height: 58,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.black,
  },
  note: {
    marginTop: 24,
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.primary,
  },
  footer: {
    backgroundColor: colors.primarySoft,
  },
  pay: {
    marginTop: 14,
    marginHorizontal: 32,
  },
});
