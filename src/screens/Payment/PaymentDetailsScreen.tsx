import React, {useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import BackHeader from '../../components/BackHeader';
import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import PaymentRows from '../../components/Payment/PaymentRows';
import PrimaryButton from '../../components/PrimaryButton';
import {StandInIcon} from '../../components/StandInIcons';
import {openTab} from '../../navigation/openTab';
import {showPaymentDone} from '../../navigation/showPaymentDone';
import {RootStackParamList} from '../../navigation/types';
import {deposit} from '../../services/wallet';
import {colors, fonts} from '../../theme';
import {formatDate, formatTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentDetails'>;

export default function PaymentDetailsScreen({navigation, route}: Props) {
  const {amount, upiId} = route.params;
  const [now] = useState(() => new Date());
  const [submitting, setSubmitting] = useState(false);

  const handleDeposit = async () => {
    setSubmitting(true);
    try {
      showPaymentDone(navigation, await deposit(amount, upiId));
    } catch {
      Alert.alert('Deposit failed', 'Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <GradientScreen>
      <BackHeader title="" onBack={navigation.goBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          Payment Details
        </Text>
        <PaymentRows
          rows={[
            ['Amount', `Rs ${amount}`],
            ['Top up Type', 'UPI'],
            ['UPI ID', upiId],
            ['Date', formatDate(now)],
            ['Time', formatTime(now)],
          ]}
        />
        <View style={styles.safe}>
          <StandInIcon name="shield" size={36} color={colors.balance} />
          <Text style={styles.safeText}>
            Test mode: no real payment will be made. By continuing, you agree to
            our Terms & Conditions.
          </Text>
        </View>
        <PrimaryButton
          label="DEPOSIT"
          disabled={submitting}
          onPress={handleDeposit}
        />
      </ScrollView>
      <BottomNav active="Wallet" onTabPress={tab => openTab(navigation, tab)} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 36,
  },
  title: {
    textAlign: 'center',
    fontFamily: fonts.formBold,
    fontSize: 32,
    lineHeight: 42,
    color: colors.black,
  },
  safe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 'auto',
    paddingTop: 40,
    paddingBottom: 24,
  },
  safeText: {
    flex: 1,
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.balance,
  },
});
