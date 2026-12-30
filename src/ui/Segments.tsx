import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Txt} from './Text';
import {textOn} from './theme';

// The small two-way switch at the top of the Rides tab.
const Segments = ({
  options,
  selected,
  onSelect,
  color,
  selectedColor,
  textColor,
}: {
  options: [string, string];
  selected: number;
  onSelect: (index: number) => void;
  color: string;
  selectedColor: string;
  textColor: string;
}) => (
  <View style={[styles.track, {backgroundColor: color}]}>
    {options.map((label, index) => {
      const on = index === selected;
      return (
        <Pressable
          key={label}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{selected: on}}
          onPress={() => !on && onSelect(index)}
          style={[styles.option, on && {backgroundColor: selectedColor}]}>
          <Txt
            size={14}
            weight={on ? 'bold' : 'medium'}
            maxFontSizeMultiplier={1}
            color={on ? textOn(selectedColor) : textColor}>
            {label}
          </Txt>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  track: {height: 44, borderRadius: 22, padding: 3, flexDirection: 'row'},
  option: {
    minWidth: 78,
    borderRadius: 19,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Segments;
