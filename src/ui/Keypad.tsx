import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {Title} from './Text';
import {colors} from './theme';

const DELETE = '⌫';

const Keypad = ({
  value,
  onChange,
  max,
  color = colors.white,
}: {
  value: string;
  onChange: (value: string) => void;
  max: number;
  color?: string;
}) => (
  <View style={styles.pad}>
    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', DELETE].map(key =>
      key ? (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={key === DELETE ? 'Delete' : key}
          onPress={() =>
            onChange(
              key === DELETE ? value.slice(0, -1) : (value + key).slice(0, max),
            )
          }
          style={({pressed}) => [styles.key, pressed && styles.pressed]}>
          <Title size={30} color={color}>
            {key}
          </Title>
        </Pressable>
      ) : (
        <View key="gap" style={styles.key} />
      ),
    )}
  </View>
);

const styles = StyleSheet.create({
  pad: {flexDirection: 'row', flexWrap: 'wrap'},
  key: {
    width: '33.33%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
  },
  pressed: {backgroundColor: 'rgba(255, 255, 255, 0.15)'},
});

export default Keypad;
