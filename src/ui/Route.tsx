import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {RoundButton} from './Button';
import {Txt} from './Text';
import {colors} from './theme';

type End = {label: string; value: string; onPress?: () => void};

// The black card with where a ride starts and ends.
const Route = ({
  from,
  to,
  onSwap,
}: {
  from: End;
  to: End;
  onSwap?: () => void;
}) => {
  const end = ({label, value, onPress}: End, lit: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{text: value}}
      disabled={!onPress}
      onPress={onPress}
      style={styles.end}>
      <Txt size={12} color={colors.off}>
        {label}
      </Txt>
      <Txt
        size={18}
        weight="semibold"
        numberOfLines={1}
        color={lit ? colors.lime : colors.white}>
        {value}
      </Txt>
    </Pressable>
  );
  return (
    <View style={styles.card}>
      <View style={styles.marks}>
        <View style={styles.dot} />
        <View style={styles.line} />
        <View style={styles.square} />
      </View>
      <View style={styles.ends}>
        {end(from, false)}
        <View style={styles.rule} />
        {end(to, true)}
      </View>
      {onSwap && (
        <RoundButton
          icon="swap"
          label="Swap"
          color={colors.lime}
          onPress={onSwap}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 132,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.ink,
  },
  marks: {alignItems: 'center', alignSelf: 'stretch', paddingVertical: 20},
  dot: {width: 14, height: 14, borderRadius: 7, backgroundColor: colors.lime},
  line: {flex: 1, width: 2, backgroundColor: colors.muted},
  square: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  ends: {flex: 1},
  end: {minHeight: 48, justifyContent: 'center'},
  rule: {height: 1, marginVertical: 6, backgroundColor: '#33302B'},
});

export default Route;
