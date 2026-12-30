import React, {useState} from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import ExpenseFilterSheet from '../../components/ExpenseFilterSheet';
import OptionMenu from '../../components/OptionMenu';
import SpendChart from '../../components/SpendChart';
import {StandInIcon} from '../../components/StandInIcons';
import useLoaded from '../../hooks/useLoaded';
import useUserName from '../../hooks/useUserName';
import {RootStackParamList} from '../../navigation/types';
import {
  applyFilter,
  ChartRange,
  DEFAULT_FILTER,
  Entry,
  getEntries,
  spendByRange,
} from '../../services/expenses';
import {colors, fonts} from '../../theme';
import {formatDateTime, recentMonths} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'Expenses'>;

const RANGES: ChartRange[] = ['Today', 'Week', 'Month', 'Year'];
const PREVIEW_COUNT = 3;

const sum = (entries: Entry[]) =>
  entries.reduce((total, {amount}) => total + amount, 0);

export default function ExpensesScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const name = useUserName();
  const entries = useLoaded(getEntries) ?? [];
  const [months] = useState(() => recentMonths(new Date(), 3));
  const [month, setMonth] = useState(months[0]);
  const [choosingMonth, setChoosingMonth] = useState(false);
  const [range, setRange] = useState<ChartRange>('Week');
  const [showAll, setShowAll] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [filter, setFilter] = useState(DEFAULT_FILTER);

  const monthEntries = entries.filter(
    ({date}) =>
      date.getMonth() === month.month && date.getFullYear() === month.year,
  );
  const income = sum(monthEntries.filter(({amount}) => amount > 0));
  const spent = -sum(monthEntries.filter(({amount}) => amount < 0));
  const balance = income - spent;
  const filtered = applyFilter(monthEntries, filter);
  const visible = showAll ? filtered : filtered.slice(0, PREVIEW_COUNT);

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={[styles.statusBar, {height: insets.top}]} />
      <ScrollView
        contentContainerStyle={{paddingBottom: insets.bottom + 24}}
        showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <View style={styles.topRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Profile"
              style={styles.avatar}
              onPress={() => navigation.navigate('Profile')}>
              <Text style={styles.initial}>{name.charAt(0).toUpperCase()}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Month: ${month.label}`}
              style={styles.month}
              onPress={() => setChoosingMonth(true)}>
              <StandInIcon name="chevronDown" size={18} />
              <Text style={styles.monthText}>{month.label}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Filter"
              style={styles.filter}
              onPress={() => setFiltering(true)}>
              <StandInIcon name="filter" size={26} color={colors.black} />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceLabel}>Account Balance</Text>
          <Text style={styles.balance}>
            {balance < 0 ? '-' : ''}₹{Math.abs(balance)}
          </Text>
          <View style={styles.cards}>
            <View style={[styles.card, {backgroundColor: colors.income}]}>
              <View style={styles.cardIcon}>
                <StandInIcon name="moneyIn" size={28} color={colors.income} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardLabel}>Income</Text>
                <Text
                  style={styles.cardAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit>
                  ₹{income}
                </Text>
              </View>
            </View>
            <View style={[styles.card, {backgroundColor: colors.expense}]}>
              <View style={styles.cardIcon}>
                <StandInIcon name="moneyOut" size={28} color={colors.expense} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardLabel}>Expenses</Text>
                <Text
                  style={styles.cardAmount}
                  numberOfLines={1}
                  adjustsFontSizeToFit>
                  ₹{spent}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add your new expense"
          style={styles.add}
          onPress={() => navigation.navigate('NewExpense')}>
          <Text style={styles.addText}>Add Your new Expense</Text>
        </TouchableOpacity>

        <Text style={[styles.heading, styles.chartHeading]}>
          Spend Frequency
        </Text>
        <SpendChart values={spendByRange(entries, range)} />
        <View style={styles.ranges}>
          {RANGES.map(item => {
            const selected = item === range;
            return (
              <TouchableOpacity
                key={item}
                accessibilityRole="button"
                accessibilityLabel={item}
                accessibilityState={{selected}}
                style={[styles.range, selected && styles.rangeSelected]}
                onPress={() => setRange(item)}>
                <Text
                  style={[
                    styles.rangeText,
                    selected && styles.rangeTextSelected,
                  ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.recentRow}>
          <Text style={styles.heading}>Recent Transaction</Text>
          {filtered.length > PREVIEW_COUNT && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={showAll ? 'See less' : 'See all'}
              hitSlop={8}
              style={styles.seeAll}
              onPress={() => setShowAll(!showAll)}>
              <Text style={styles.seeAllText}>
                {showAll ? 'See Less' : 'See All'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {visible.map(({id, title, note, amount, date}) => (
          <View key={id} style={styles.entry}>
            <View style={styles.entryIcon}>
              <StandInIcon name="receipt" size={30} />
            </View>
            <View style={styles.entryBody}>
              <View style={styles.entryRow}>
                <Text style={styles.entryTitle}>{title}</Text>
                <Text
                  style={[
                    styles.entryAmount,
                    {color: amount > 0 ? colors.income : colors.expense},
                  ]}>
                  {amount > 0 ? '+' : '-'} ₹{Math.abs(amount)}
                </Text>
              </View>
              <Text style={styles.entryNote}>{note}</Text>
              <Text style={styles.entryNote}>{formatDateTime(date)}</Text>
            </View>
          </View>
        ))}
        {visible.length === 0 && (
          <Text style={styles.empty}>No matching transactions this month</Text>
        )}
      </ScrollView>

      <OptionMenu
        visible={choosingMonth}
        options={months.map(({label}) => label)}
        onSelect={label => {
          setMonth(months.find(item => item.label === label) ?? month);
          setShowAll(false);
        }}
        onClose={() => setChoosingMonth(false)}
      />
      <ExpenseFilterSheet
        visible={filtering}
        filter={filter}
        onApply={setFilter}
        onClose={() => setFiltering(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  statusBar: {
    backgroundColor: colors.expenseTop,
  },
  top: {
    paddingTop: 12,
    paddingBottom: 23,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: colors.expenseTop,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
  },
  avatar: {
    width: 38,
    height: 38,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  initial: {
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    color: colors.primary,
  },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  monthText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.black,
  },
  filter: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceLabel: {
    marginTop: 10,
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.textMuted,
  },
  balance: {
    marginTop: 9,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 40,
    lineHeight: 48,
    color: colors.textBody,
  },
  cards: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 22,
    marginHorizontal: 16,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 80,
    paddingHorizontal: 16,
    borderRadius: 28,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  cardBody: {
    flex: 1,
  },
  cardLabel: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.white,
  },
  cardAmount: {
    fontFamily: fonts.formSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.white,
  },
  add: {
    height: 48,
    marginTop: 15,
    marginHorizontal: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.expense,
  },
  addText: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    color: colors.white,
  },
  heading: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textBody,
  },
  chartHeading: {
    marginTop: 36,
    marginBottom: 14,
    marginLeft: 16,
  },
  ranges: {
    flexDirection: 'row',
    marginTop: 14,
    marginHorizontal: 14,
  },
  range: {
    flex: 1,
    height: 34,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeSelected: {
    backgroundColor: colors.rangeSelected,
  },
  rangeText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.textMuted,
  },
  rangeTextSelected: {
    fontFamily: fonts.formBold,
    color: colors.primary,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
    marginTop: 20,
    marginBottom: 12,
    marginHorizontal: 16,
  },
  seeAll: {
    height: 32,
    paddingHorizontal: 15,
    borderRadius: 16,
    justifyContent: 'center',
    backgroundColor: colors.primaryFill,
  },
  seeAllText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.primary,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginHorizontal: 18,
    padding: 14,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  entryIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.rangeSelected,
  },
  entryBody: {
    flex: 1,
    marginLeft: 10,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  entryTitle: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textBody,
  },
  entryAmount: {
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  entryNote: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  empty: {
    marginVertical: 24,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textMuted,
  },
});
