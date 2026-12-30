// Payments are not built yet, so these screens show the design without any
// made-up balance, and nothing on them moves money.
import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {Button} from '../../ui/Button';
import {Choices, Field} from '../../ui/Fields';
import Icon, {IconName} from '../../ui/Icon';
import Keypad from '../../ui/Keypad';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, textOn} from '../../ui/theme';

const SOON = 'Coming soon';
const nothing = () => {};

export const WalletScreen = ({navigation}: ScreenProps<'Wallet'>) => {
  const tile = (
    label: string,
    icon: IconName,
    color: string,
    onPress: () => void,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.tile, {backgroundColor: color}]}>
      <Icon name={icon} color={textOn(color)} />
      <Txt size={17} weight="bold" color={textOn(color)}>
        {label}
      </Txt>
    </Pressable>
  );
  return (
    <Screen color={colors.ink} tab="Wallet">
      <Title
        size={26}
        weight="displayBold"
        color={colors.white}
        style={styles.name}>
        Wallet
      </Title>
      <Txt size={15} color={colors.off}>
        Balance
      </Txt>
      <Title size={120} color={colors.lime} lines={1} style={styles.balance}>
        Soon
      </Title>
      <View style={styles.tiles}>
        {tile('Add', 'plus', colors.blue, () =>
          navigation.navigate('AddMoney'),
        )}
        {tile('Send', 'up', colors.orange, () =>
          navigation.navigate('SendMoney'),
        )}
        {tile('Get', 'down', colors.pink, () =>
          navigation.navigate('GetMoney'),
        )}
      </View>
      <View style={styles.sheet}>
        <Title size={20} weight="displayBold">
          Recent
        </Title>
        <Txt size={15} color={colors.muted} style={styles.empty}>
          The wallet is coming soon. Until then, pay your driver directly by
          cash or UPI.
        </Txt>
      </View>
    </Screen>
  );
};

const AMOUNTS = [100, 200, 500] as const;

export const AddMoneyScreen = (_: ScreenProps<'AddMoney'>) => {
  const [amount, setAmount] = useState('200');
  return (
    <Screen
      color={colors.blue}
      back
      footer={
        <Button label={SOON} color={colors.lime} disabled onPress={nothing} />
      }>
      <Title size={44} color={colors.white}>
        Add money
      </Title>
      <Title
        size={120}
        color={colors.lime}
        center
        lines={1}
        style={styles.amount}>
        ₹{amount || '0'}
      </Title>
      <Choices
        options={AMOUNTS}
        value={Number(amount) as 100}
        onChange={value => setAmount(String(value))}
        format={value => `₹${value}`}
        color={colors.white}
        selectedColor={colors.lime}
      />
      <View style={styles.pad}>
        <Keypad value={amount} onChange={setAmount} max={5} />
      </View>
    </Screen>
  );
};

const MoneyScreen = ({
  color,
  title,
  field,
}: {
  color: string;
  title: string;
  field: string;
}) => (
  <Screen
    color={color}
    back
    footer={<Button label={SOON} disabled onPress={nothing} />}>
    <Title size={56} style={styles.moneyTitle}>
      {title}
    </Title>
    <Field label={field} placeholder="Someone you rode with" editable={false} />
    <Title size={110} center style={styles.amount}>
      ₹0
    </Title>
    <Txt>This starts working when the wallet opens.</Txt>
  </Screen>
);

export const SendMoneyScreen = (_: ScreenProps<'SendMoney'>) => (
  <MoneyScreen color={colors.orange} title="Send" field="To" />
);

export const GetMoneyScreen = (_: ScreenProps<'GetMoney'>) => (
  <MoneyScreen color={colors.pink} title="Ask" field="From" />
);

const styles = StyleSheet.create({
  name: {marginTop: 26, marginBottom: 26},
  balance: {marginLeft: -4},
  tiles: {flexDirection: 'row', gap: 10, marginTop: 28},
  tile: {
    flex: 1,
    height: 96,
    borderRadius: 28,
    padding: 17,
    justifyContent: 'space-between',
  },
  sheet: {
    flexGrow: 1,
    marginHorizontal: -20,
    marginTop: 30,
    marginBottom: -106,
    padding: 24,
    paddingBottom: 130,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: colors.white,
  },
  empty: {marginTop: 14},
  amount: {marginVertical: 40},
  pad: {marginTop: 16},
  moneyTitle: {marginBottom: 32},
});
