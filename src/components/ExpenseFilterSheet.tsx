import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import {
  DEFAULT_FILTER,
  EntrySort,
  EntryType,
  EXPENSE_CATEGORIES,
  ExpenseFilter,
} from '../services/expenses';
import {colors, fonts} from '../theme';
import BottomSheet from './BottomSheet';
import Chip from './Chip';
import PrimaryButton from './PrimaryButton';

const TYPES: EntryType[] = ['Income', 'Expense'];
const SORTS: EntrySort[] = ['Highest', 'Lowest', 'Newest', 'Oldest'];

type Props = {
  visible: boolean;
  filter: ExpenseFilter;
  onApply: (filter: ExpenseFilter) => void;
  onClose: () => void;
};

export default function ExpenseFilterSheet({
  visible,
  filter,
  onApply,
  onClose,
}: Props) {
  const [draft, setDraft] = useState(filter);

  // Start from the applied filter each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setDraft(filter);
    }
  }, [visible, filter]);

  const toggleCategory = (category: string) =>
    setDraft({
      ...draft,
      categories: draft.categories.includes(category)
        ? draft.categories.filter(item => item !== category)
        : [...draft.categories, category],
    });

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.titleRow}>
        <Text style={styles.heading}>Filter Transaction</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Reset"
          hitSlop={8}
          style={styles.reset}
          onPress={() => setDraft(DEFAULT_FILTER)}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.heading}>Filter By</Text>
      <View style={styles.chips}>
        {TYPES.map(type => (
          <Chip
            key={type}
            label={type}
            selected={draft.type === type}
            onPress={() =>
              setDraft({...draft, type: draft.type === type ? null : type})
            }
          />
        ))}
      </View>
      <Text style={styles.heading}>Sort By</Text>
      <View style={styles.chips}>
        {SORTS.map(sort => (
          <Chip
            key={sort}
            label={sort}
            selected={draft.sort === sort}
            onPress={() => setDraft({...draft, sort})}
          />
        ))}
      </View>
      <View style={styles.titleRow}>
        <Text style={styles.heading}>Category</Text>
        <Text style={styles.count}>{draft.categories.length} Selected</Text>
      </View>
      <View style={styles.chips}>
        {EXPENSE_CATEGORIES.map(category => (
          <Chip
            key={category}
            label={category}
            selected={draft.categories.includes(category)}
            onPress={() => toggleCategory(category)}
          />
        ))}
      </View>
      <PrimaryButton
        label="Apply"
        onPress={() => {
          onApply(draft);
          onClose();
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  heading: {
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textBody,
  },
  reset: {
    height: 32,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  resetText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.primary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 18,
  },
  count: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.textMuted,
  },
});
