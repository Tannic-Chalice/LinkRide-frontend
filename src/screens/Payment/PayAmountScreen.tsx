import React, {useState} from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BackIcon from '../../assets/images/Wallet/back.svg';
import Avatar from '../../components/Avatar';
import BottomSheet from '../../components/BottomSheet';
import GradientScreen from '../../components/GradientScreen';
import KeyPad from '../../components/KeyPad';
import PrimaryButton from '../../components/PrimaryButton';
import useLoaded from '../../hooks/useLoaded';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {Account, getAccounts} from '../../services/wallet';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PayAmount'>;

const MAX_DIGITS = 5;

export default function PayAmountScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {payee} = route.params;
  const accounts = useLoaded(getAccounts) ?? [];
  const [digits, setDigits] = useState('');
  const [choosing, setChoosing] = useState(false);
  const [accountId, setAccountId] = useState<Account['id']>('wallet');

  const amount = Number(digits);

  const handleProceed = () => {
    if (amount > 0) {
      setChoosing(true);
    } else {
      Alert.alert('Enter an amount', 'The amount must be more than Rs 0.');
    }
  };

  const handleAccount = () => {
    const account = accounts.find(({id}) => id === accountId);
    if (!account) {
      return;
    }
    if (amount > account.balance) {
      Alert.alert(
        'Not enough money',
        `${account.name} has Rs ${account.balance}. Choose another account or a smaller amount.`,
      );
      return;
    }
    setChoosing(false);
    navigation.navigate('PayPin', {payee, amount, account});
  };

  return (
    <GradientScreen>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
          onPress={() => navigation.navigate('Wallet')}>
          <BackIcon />
        </TouchableOpacity>
        <Avatar name={payee.name} size={40} />
        <View>
          <Text style={styles.name}>{payee.name}</Text>
          <Text style={styles.upi}>{payee.upiId}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.chip}>
          <Text style={styles.chipText}>Amount</Text>
        </View>
        <Text
          style={[styles.amount, amount === 0 && styles.amountEmpty]}
          numberOfLines={1}>
          {amount === 0 ? '0' : `Rs ${amount}`}
        </Text>
      </View>
      <View style={[styles.footer, {paddingBottom: insets.bottom + 20}]}>
        <KeyPad
          onDigit={digit =>
            setDigits(current =>
              current.length < MAX_DIGITS && (current || digit !== '0')
                ? current + digit
                : current,
            )
          }
          onDelete={() => setDigits(current => current.slice(0, -1))}
        />
        <PrimaryButton
          label="Proceed"
          style={styles.proceed}
          onPress={handleProceed}
        />
      </View>

      <BottomSheet
        visible={choosing}
        color={colors.primarySoft}
        onClose={() => setChoosing(false)}>
        <Text style={styles.from}>From</Text>
        {accounts.map(({id, name, balance}) => {
          const checked = id === accountId;
          return (
            <TouchableOpacity
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={name}
              accessibilityState={{checked}}
              style={styles.account}
              onPress={() => setAccountId(id)}>
              <Image
                source={require('../../assets/images/Wallet/upi.png')}
                style={styles.accountLogo}
              />
              <View style={styles.accountText}>
                <Text style={styles.accountName}>{name}</Text>
                <Text style={styles.accountBalance}>
                  Available Balance {balance}
                </Text>
              </View>
              <View style={[styles.radio, checked && styles.radioChecked]} />
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Link bank account"
          style={styles.link}
          onPress={() => showComingSoon('Link bank account')}>
          <Text style={styles.linkText}>
            + Link Bank Account or Credit Card
          </Text>
        </TouchableOpacity>
        <PrimaryButton
          label="Continue"
          style={styles.proceed}
          onPress={handleAccount}
        />
      </BottomSheet>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
    paddingBottom: 14,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  name: {
    fontFamily: fonts.formSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.black,
  },
  upi: {
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 17,
    color: colors.black,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: 26,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  chipText: {
    fontFamily: fonts.form,
    fontSize: 18,
    lineHeight: 24,
    color: colors.white,
  },
  amount: {
    marginTop: 18,
    fontFamily: fonts.form,
    fontSize: 44,
    lineHeight: 56,
    color: colors.black,
  },
  amountEmpty: {
    color: colors.balance,
  },
  footer: {
    backgroundColor: colors.primarySoft,
  },
  proceed: {
    marginTop: 14,
    marginHorizontal: 32,
  },
  from: {
    marginBottom: 8,
    fontFamily: fonts.formMedium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.black,
  },
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 66,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  accountLogo: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  accountText: {
    flex: 1,
    marginHorizontal: 10,
  },
  accountName: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 19,
    color: colors.black,
  },
  accountBalance: {
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 17,
    color: colors.placeholder,
  },
  radio: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
  },
  radioChecked: {
    borderWidth: 6,
    borderColor: colors.primary,
  },
  link: {
    height: 48,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: fonts.formMedium,
    fontSize: 13,
    color: colors.mapRoute,
  },
});
