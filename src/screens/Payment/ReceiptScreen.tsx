import React from 'react';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import GradientScreen from '../../components/GradientScreen';
import BackHeader from '../../components/BackHeader';
import PaymentRows from '../../components/Payment/PaymentRows';
import PrimaryButton from '../../components/PrimaryButton';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';
import {formatDate, formatTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Receipt'>;

// Based on the Payment Details design: the receipt's own frame is not exported.
export default function ReceiptScreen({navigation, route}: Props) {
  const {title, amount, method, upiId, date} = route.params.receipt;
  const paidAt = new Date(date);
  const openWallet = () => navigation.navigate('Wallet');

  return (
    <GradientScreen>
      <BackHeader title="Receipt" onBack={openWallet} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.amount}>Rs {amount}</Text>
        <Text style={styles.title}>{title}</Text>
        <PaymentRows
          rows={[
            ['Paid with', method],
            ['UPI ID', upiId],
            ['Date', formatDate(paidAt)],
            ['Time', formatTime(paidAt)],
          ]}
        />
        <Text style={styles.note}>Test receipt. No real money was moved.</Text>
        <PrimaryButton label="Done" onPress={openWallet} />
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 40,
    paddingBottom: 28,
    paddingHorizontal: 36,
  },
  amount: {
    textAlign: 'center',
    fontFamily: fonts.formBold,
    fontSize: 36,
    lineHeight: 46,
    color: colors.black,
  },
  title: {
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  note: {
    marginTop: 40,
    marginBottom: 24,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.balance,
  },
});
