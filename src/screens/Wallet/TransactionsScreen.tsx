import React, {useEffect, useState} from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import SearchIcon from '../../assets/images/Profile/search.svg';
import CalendarIcon from '../../assets/images/Wallet/calendar.svg';
import BackHeader from '../../components/BackHeader';
import GradientScreen from '../../components/GradientScreen';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {getTransactions, Transaction} from '../../services/wallet';
import {colors, fonts} from '../../theme';
import {formatDateTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Transactions'>;

function TransactionRow({title, amount, date}: Transaction) {
  const incoming = amount > 0;
  const color = incoming ? colors.moneyIn : colors.moneyOut;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.monogram,
          {
            backgroundColor: incoming
              ? colors.moneyInTint
              : colors.moneyOutTint,
          },
        ]}>
        <Text style={[styles.monogramText, {color}]}>{title.charAt(0)}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.dateRow}>
          <CalendarIcon />
          <Text style={styles.date}>{formatDateTime(date)}</Text>
        </View>
      </View>
      <Text style={[styles.rowAmount, {color}]}>
        {incoming ? '+' : '-'} Rs {Math.abs(amount)}
      </Text>
    </View>
  );
}

export default function TransactionsScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);

  useEffect(() => {
    let mounted = true;
    getTransactions().then(result => {
      if (mounted) {
        setTransactions(result);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <GradientScreen>
      <BackHeader title="Transactions" onBack={navigation.goBack}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={12}
          onPress={() => showComingSoon('Search')}>
          <SearchIcon />
        </TouchableOpacity>
      </BackHeader>
      {transactions && (
        <FlatList
          data={transactions}
          keyExtractor={item => item.id}
          renderItem={({item}) => <TransactionRow {...item} />}
          contentContainerStyle={{
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>No transactions yet</Text>
          }
        />
      )}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 81,
    marginHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  monogram: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
  },
  rowBody: {
    flex: 1,
    marginHorizontal: 16,
  },
  rowTitle: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.black,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  date: {
    flex: 1,
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  rowAmount: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
  },
  empty: {
    marginTop: 60,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
