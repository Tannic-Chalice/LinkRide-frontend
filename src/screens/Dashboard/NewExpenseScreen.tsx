import React, {useState} from 'react';
import {
  Alert,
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

import BottomSheet from '../../components/BottomSheet';
import OptionMenu from '../../components/OptionMenu';
import PrimaryButton from '../../components/PrimaryButton';
import {StandInIcon} from '../../components/StandInIcons';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {
  addExpense,
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
} from '../../services/expenses';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NewExpense'>;

const ATTACHMENTS = [
  {title: 'Camera', icon: 'camera'},
  {title: 'Image', icon: 'image'},
  {title: 'Document', icon: 'file'},
] as const;

export default function NewExpenseScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [method, setMethod] = useState('');
  const [menu, setMenu] = useState<'category' | 'method' | null>(null);
  const [attaching, setAttaching] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (Number(amount) <= 0 || !category || !method) {
      Alert.alert(
        'Complete the expense',
        'Enter an amount, then choose a category and how you paid.',
      );
      return;
    }
    setSaving(true);
    await addExpense({
      amount: Number(amount),
      category,
      note: description.trim() || method,
    });
    navigation.goBack();
  };

  const renderPicker = (
    label: string,
    value: string,
    target: 'category' | 'method',
  ) => (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.field}
      onPress={() => setMenu(target)}>
      <Text style={[styles.fieldText, !value && styles.placeholder]}>
        {value || label}
      </Text>
      <StandInIcon name="chevronDown" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, {paddingTop: insets.top}]}
      keyboardShouldPersistTaps="handled">
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
          onPress={navigation.goBack}>
          <StandInIcon name="arrowLeft" color={colors.white} />
        </TouchableOpacity>
        <Text accessibilityRole="header" style={styles.title}>
          Expense
        </Text>
        <View style={styles.headerSpace} />
      </View>

      <Text style={styles.question}>How much?</Text>
      <View style={styles.amountRow}>
        <Text style={styles.amount}>₹</Text>
        <TextInput
          accessibilityLabel="Amount"
          style={[styles.amount, styles.amountInput]}
          placeholder="0"
          placeholderTextColor={colors.white}
          value={amount}
          onChangeText={value =>
            setAmount(value.replace(/\D/g, '').replace(/^0+/, ''))
          }
          keyboardType="number-pad"
          maxLength={6}
        />
      </View>

      <View style={[styles.sheet, {paddingBottom: insets.bottom + 24}]}>
        {renderPicker('Category', category, 'category')}
        <TextInput
          accessibilityLabel="Description"
          style={[styles.field, styles.fieldText]}
          placeholder="Description"
          placeholderTextColor={colors.textMuted}
          value={description}
          onChangeText={setDescription}
        />
        {renderPicker('Paid with', method, 'method')}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add attachment"
          style={[styles.field, styles.attach]}
          onPress={() => setAttaching(true)}>
          <StandInIcon name="clip" color={colors.textMuted} />
          <Text style={[styles.fieldText, styles.placeholder]}>
            Add attachment
          </Text>
        </TouchableOpacity>
        <PrimaryButton
          label="Continue"
          disabled={saving}
          onPress={handleSubmit}
        />
      </View>

      <OptionMenu
        visible={menu !== null}
        options={menu === 'method' ? PAYMENT_METHODS : EXPENSE_CATEGORIES}
        onSelect={menu === 'method' ? setMethod : setCategory}
        onClose={() => setMenu(null)}
      />
      <BottomSheet visible={attaching} onClose={() => setAttaching(false)}>
        <View style={styles.attachments}>
          {ATTACHMENTS.map(({title, icon}) => (
            <TouchableOpacity
              key={title}
              accessibilityRole="button"
              accessibilityLabel={title}
              style={styles.attachment}
              onPress={() => {
                setAttaching(false);
                showComingSoon(title);
              }}>
              <StandInIcon name={icon} size={30} />
              <Text style={styles.attachmentText}>{title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.expense,
  },
  content: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  headerSpace: {
    width: 24,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.white,
  },
  question: {
    marginTop: 60,
    marginLeft: 26,
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.expenseLight,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    marginHorizontal: 26,
  },
  amount: {
    fontFamily: fonts.formSemiBold,
    fontSize: 56,
    color: colors.white,
  },
  amountInput: {
    flex: 1,
    padding: 0,
  },
  sheet: {
    gap: 16,
    marginTop: 'auto',
    paddingTop: 24,
    paddingHorizontal: 16,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.white,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  fieldText: {
    fontFamily: fonts.form,
    fontSize: 16,
    color: colors.textBody,
  },
  placeholder: {
    color: colors.textMuted,
  },
  attach: {
    justifyContent: 'center',
    gap: 10,
    borderStyle: 'dashed',
  },
  attachments: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 16,
  },
  attachment: {
    flex: 1,
    height: 91,
    gap: 8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  attachmentText: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    color: colors.primary,
  },
});
