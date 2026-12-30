import React, {useCallback, useState} from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import HistoryIcon from '../../assets/images/Wallet/history.svg';
import ScanIcon from '../../assets/images/Wallet/scan.svg';
import BackHeader from '../../components/BackHeader';
import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import AmountSlider from '../../components/Wallet/AmountSlider';
import {openTab} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {getBalance} from '../../services/wallet';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Wallet'>;

const QUICK_AMOUNTS = [100, 200, 300, 500];
const UPI_PATTERN = /^[\w.-]{2,}@[a-z][a-z0-9]+$/i;

export default function WalletScreen({navigation}: Props) {
  const [amount, setAmount] = useState(QUICK_AMOUNTS[0]);
  const [balance, setBalance] = useState<number | null>(null);
  const [upiId, setUpiId] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getBalance().then(value => {
        if (active) {
          setBalance(value);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const handleDeposit = () => {
    if (!UPI_PATTERN.test(upiId.trim())) {
      Alert.alert('Enter your UPI ID', 'It should look like name@bank.');
      return;
    }
    navigation.navigate('PaymentDetails', {amount, upiId: upiId.trim()});
  };

  return (
    <GradientScreen>
      <BackHeader title="Wallet" onBack={() => navigation.navigate('Home')}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Transactions"
          hitSlop={10}
          onPress={() => navigation.navigate('Transactions')}>
          <HistoryIcon />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Scan QR code"
          hitSlop={10}
          onPress={() => navigation.navigate('Scanner')}>
          <ScanIcon />
        </TouchableOpacity>
      </BackHeader>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.amountLabel}>Amount</Text>
        <Text style={styles.amount}>Rs {amount}</Text>
        <Text style={styles.balance}>
          Your Current Balance: {balance === null ? '' : `Rs ${balance}`}
        </Text>

        <View style={styles.slider}>
          <AmountSlider
            value={amount}
            min={100}
            max={500}
            step={50}
            onChange={setAmount}
          />
        </View>

        <View style={styles.quickAmounts}>
          {QUICK_AMOUNTS.map(value => {
            const selected = value === amount;
            return (
              <TouchableOpacity
                key={value}
                accessibilityRole="button"
                accessibilityLabel={`Rs ${value}`}
                accessibilityState={{selected}}
                style={[styles.quick, selected && styles.quickSelected]}
                onPress={() => setAmount(value)}>
                <Text style={styles.quickText}>{value}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.upiLabel}>Enter UPI</Text>
        <View style={styles.upiRow}>
          <Image
            source={require('../../assets/images/Wallet/upi.png')}
            style={styles.upiLogo}
          />
          <TextInput
            accessibilityLabel="UPI ID"
            style={styles.upiInput}
            placeholder="Enter your UPI"
            placeholderTextColor={colors.textPrimary}
            value={upiId}
            onChangeText={setUpiId}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Deposit"
          style={styles.deposit}
          onPress={handleDeposit}>
          <Text style={styles.depositText}>DEPOSIT</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav active="Wallet" onTabPress={tab => openTab(navigation, tab)} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 33,
    paddingBottom: 29,
  },
  amountLabel: {
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 22,
    color: colors.black,
  },
  amount: {
    textAlign: 'center',
    fontFamily: fonts.formBold,
    fontSize: 36,
    lineHeight: 44,
    color: colors.black,
  },
  balance: {
    marginTop: 17,
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 17,
    color: colors.balance,
  },
  slider: {
    marginTop: 21,
    marginHorizontal: 66,
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginHorizontal: 40,
  },
  quick: {
    width: 53,
    height: 53,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickSelected: {
    borderColor: 'transparent',
    backgroundColor: colors.primaryTint,
  },
  quickText: {
    fontFamily: fonts.formBold,
    fontSize: 20,
    color: colors.black,
  },
  upiLabel: {
    marginTop: 46,
    marginLeft: 33,
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  upiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 30,
    marginLeft: 28,
    marginRight: 36,
  },
  upiLogo: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  upiInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 15,
    paddingVertical: 0,
    borderWidth: 1,
    borderColor: colors.black,
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  deposit: {
    height: 55,
    marginTop: 'auto',
    marginHorizontal: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  depositText: {
    fontFamily: fonts.form,
    fontSize: 16,
    color: colors.white,
  },
});
