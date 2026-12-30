import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Title, Txt} from './Text';
import {colors, textOn} from './theme';

// A line in a white sheet, such as the later rides on Home and past trips.
export const ChipRow = ({
  chip,
  chipBelow,
  color,
  title,
  text,
  amount,
  action,
  onAction,
  onPress,
}: {
  chip: string;
  chipBelow?: string;
  color: string;
  title: string;
  text: string;
  amount: string;
  action?: string;
  onAction?: () => void;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${chip}${
      chipBelow ? ` ${chipBelow}` : ''
    }, ${title}, ${text}, ${amount}`}
    onPress={onPress}
    style={styles.row}>
    <View
      style={[
        styles.chip,
        chipBelow ? styles.square : null,
        {backgroundColor: color},
      ]}>
      <Title size={23} color={textOn(color)} lines={1}>
        {chip}
      </Title>
      {chipBelow && (
        <Txt size={11} weight="semibold" color={textOn(color)}>
          {chipBelow}
        </Txt>
      )}
    </View>
    <View style={styles.words}>
      <Txt size={16} weight="semibold" numberOfLines={1}>
        {title}
      </Txt>
      <Txt size={13} color={colors.muted} numberOfLines={1}>
        {text}
      </Txt>
    </View>
    <View style={styles.end}>
      <Txt size={15} weight="bold">
        {amount}
      </Txt>
      {action && (
        <Txt
          size={12}
          weight="semibold"
          color={colors.blue}
          accessibilityRole="button"
          accessibilityLabel={action}
          onPress={onAction}>
          {action}
        </Txt>
      )}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  chip: {
    width: 86,
    height: 56,
    borderRadius: 18,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  square: {width: 58, height: 58},
  words: {flex: 1},
  end: {alignItems: 'flex-end', gap: 4},
});
