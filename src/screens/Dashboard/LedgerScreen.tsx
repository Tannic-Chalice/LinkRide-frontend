import React, {useEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {StandInIcon} from '../../components/StandInIcons';
import WhiteScreen from '../../components/WhiteScreen';
import useUserName from '../../hooks/useUserName';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {getLedger, Ledger, LedgerPeriod} from '../../services/ledger';
import {colors, fonts} from '../../theme';
import {greeting} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Ledger'>;

const ACTIONS = [
  {title: 'See All', icon: 'list'},
  {title: 'Get PDF', icon: 'download'},
] as const;

export default function LedgerScreen({navigation}: Props) {
  const name = useUserName();
  const [period, setPeriod] = useState<LedgerPeriod>('Monthly');
  const [ledger, setLedger] = useState<Ledger | null>(null);

  useEffect(() => {
    let current = true;
    getLedger(period).then(result => {
      if (current) {
        setLedger(result);
      }
    });
    return () => {
      current = false;
    };
  }, [period]);

  const rows = ledger
    ? [
        {
          label: 'Total Amount',
          amount: ledger.total,
          color: colors.black,
        },
        {
          label: 'Cash Collection',
          amount: ledger.cash,
          color: colors.moneyIn,
        },
        {
          label: 'Online Payment',
          amount: ledger.online,
          color: colors.primary,
        },
        {
          label: 'Commission (20%)',
          amount: ledger.commission,
          color: colors.primary,
        },
        {
          label: 'Convenience Fee (2.5%)',
          amount: ledger.convenienceFee,
          color: colors.primary,
        },
      ]
    : [];

  return (
    <WhiteScreen title="Ledger" onBack={() => navigation.navigate('Home')}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.hello} numberOfLines={1}>
          Hello {name}
        </Text>
        <Text style={styles.greeting}>{greeting(new Date())}</Text>

        <View style={styles.actions}>
          {ACTIONS.map(({title, icon}) => (
            <TouchableOpacity
              key={title}
              accessibilityRole="button"
              accessibilityLabel={title}
              style={styles.action}
              onPress={() => showComingSoon(title)}>
              <StandInIcon name={icon} size={46} />
              <Text style={styles.actionText}>{title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.ordersRow}>
          <Text style={styles.orders}>Orders</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Showing ${period}. Change period`}
            hitSlop={10}
            style={styles.period}
            onPress={() =>
              setPeriod(period === 'Monthly' ? 'Weekly' : 'Monthly')
            }>
            <Text style={styles.periodText}>{period}</Text>
            <StandInIcon name="chevronDown" size={12} />
          </TouchableOpacity>
        </View>

        {ledger && (
          <View style={styles.table}>
            {rows.map(({label, amount, color}) => (
              <View key={label} style={styles.row}>
                <Text style={styles.label}>{label}</Text>
                <Text style={[styles.amount, {color}]}>₹ {amount}</Text>
              </View>
            ))}
            <View style={[styles.row, styles.earnings]}>
              <Text style={styles.label}>Your Earnings</Text>
              <Text style={[styles.amount, {color: colors.moneyIn}]}>
                ₹ {ledger.earnings}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </WhiteScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 24,
    paddingBottom: 40,
  },
  hello: {
    marginHorizontal: 29,
    fontFamily: fonts.formSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.placeholder,
  },
  greeting: {
    marginLeft: 29,
    fontFamily: fonts.form,
    fontSize: 16,
    lineHeight: 22,
    color: colors.handle,
  },
  actions: {
    flexDirection: 'row',
    gap: 34,
    marginTop: 32,
    marginHorizontal: 30,
  },
  action: {
    flex: 1,
    height: 140,
    gap: 12,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    elevation: 4,
  },
  actionText: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
    color: colors.primary,
  },
  ordersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginLeft: 34,
    marginRight: 27,
  },
  orders: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.black,
  },
  period: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 5,
  },
  periodText: {
    fontFamily: fonts.form,
    fontSize: 12,
    color: colors.primary,
  },
  table: {
    marginTop: 24,
    marginHorizontal: 19,
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    backgroundColor: colors.white,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 42,
    marginHorizontal: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  earnings: {
    marginTop: 10,
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    borderBottomWidth: 0,
  },
  label: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    color: colors.black,
  },
  amount: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
  },
});
