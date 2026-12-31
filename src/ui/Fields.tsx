import React, {ReactNode, useState} from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import Icon from './Icon';
import {Txt} from './Text';
import {colors, fonts} from './theme';

type FieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  // White on coloured screens, grey on white ones.
  grey?: boolean;
  // Makes the whole field a button instead of a text box.
  onPress?: () => void;
  tall?: boolean;
};

export const Field = ({label, grey, onPress, tall, ...input}: FieldProps) => {
  const [shown, setShown] = useState(false);
  const style = [
    styles.field,
    grey && {backgroundColor: colors.field},
    tall && styles.tall,
  ];
  const caption = (
    <Txt size={12} color={colors.muted}>
      {label}
    </Txt>
  );
  if (onPress || input.editable === false) {
    return (
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={label}
        accessibilityValue={{text: input.value}}
        disabled={!onPress}
        onPress={onPress}
        style={style}>
        {caption}
        <Txt
          size={17}
          numberOfLines={1}
          color={input.value ? colors.ink : colors.muted}>
          {input.value || input.placeholder}
        </Txt>
      </Pressable>
    );
  }
  const box = (
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={colors.muted}
      multiline={tall}
      {...input}
      secureTextEntry={input.secureTextEntry && !shown}
      style={[styles.input, tall && styles.tallInput]}
    />
  );
  if (!input.secureTextEntry) {
    return (
      <View style={style}>
        {caption}
        {box}
      </View>
    );
  }
  // A password field has an eye that shows what was typed.
  return (
    <View style={[style, styles.secret]}>
      <View style={styles.secretText}>
        {caption}
        {box}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={shown ? 'Hide password' : 'Show password'}
        onPress={() => setShown(!shown)}
        hitSlop={12}>
        <Icon name={shown ? 'eyeOff' : 'eye'} color={colors.muted} />
      </Pressable>
    </View>
  );
};

export const Toggle = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) => (
  <Pressable
    accessibilityRole="switch"
    accessibilityLabel={label}
    accessibilityState={{checked: value}}
    onPress={() => onChange(!value)}
    hitSlop={8}
    style={[
      styles.track,
      {backgroundColor: value ? colors.ink : colors.off},
      value && styles.trackOn,
    ]}>
    <View
      style={[
        styles.knob,
        {backgroundColor: value ? colors.lime : colors.white},
      ]}
    />
  </Pressable>
);

export const ToggleRow = ({
  grey = true,
  ...toggle
}: Parameters<typeof Toggle>[0] & {grey?: boolean}) => (
  <View
    style={[styles.row, {backgroundColor: grey ? colors.field : colors.white}]}>
    <Txt size={16} weight="semibold">
      {toggle.label}
    </Txt>
    <Toggle {...toggle} />
  </View>
);

// One choice out of a list. The chosen one is black with lime text.
export const Option = ({
  label,
  selected,
  onPress,
  height = 58,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  height?: number;
}) => (
  <Pressable
    accessibilityRole="radio"
    accessibilityLabel={label}
    accessibilityState={{selected}}
    onPress={onPress}
    style={[
      styles.option,
      {
        height,
        borderRadius: height / 2,
        backgroundColor: selected ? colors.ink : colors.field,
      },
    ]}>
    <Txt
      size={16}
      weight="semibold"
      color={selected ? colors.lime : colors.ink}>
      {label}
    </Txt>
  </Pressable>
);

// A row of equal choices, such as 1, 2 and 3 seats.
export const Choices = <T extends string | number>({
  options,
  value,
  onChange,
  format = String,
  height = 56,
  color = colors.field,
  selectedColor = colors.ink,
}: {
  options: readonly T[];
  value: T | undefined;
  onChange: (value: T) => void;
  format?: (value: T) => string;
  height?: number;
  color?: string;
  selectedColor?: string;
}) => (
  <View style={styles.choices}>
    {options.map(option => {
      const selected = option === value;
      return (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityLabel={format(option)}
          accessibilityState={{selected}}
          onPress={() => onChange(option)}
          style={[
            styles.choice,
            {
              height,
              borderRadius: height / 2,
              backgroundColor: selected ? selectedColor : color,
            },
          ]}>
          <Txt
            size={15}
            weight="bold"
            numberOfLines={1}
            adjustsFontSizeToFit
            color={
              selected && selectedColor === colors.ink
                ? colors.lime
                : colors.ink
            }>
            {format(option)}
          </Txt>
        </Pressable>
      );
    })}
  </View>
);

export const TagChip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityLabel={label}
    accessibilityState={{checked: selected}}
    onPress={onPress}
    style={[
      styles.tag,
      {backgroundColor: selected ? colors.ink : colors.white},
    ]}>
    <Txt
      size={13}
      weight="semibold"
      color={selected ? colors.lime : colors.ink}>
      {label}
    </Txt>
  </Pressable>
);

export const Stack = ({
  children,
  gap = 8,
}: {
  children: ReactNode;
  gap?: number;
}) => <View style={{gap}}>{children}</View>;

const styles = StyleSheet.create({
  field: {
    minHeight: 66,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 11,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  tall: {minHeight: 190, justifyContent: 'flex-start', paddingTop: 18},
  secret: {flexDirection: 'row', alignItems: 'center', gap: 12},
  secretText: {flex: 1},
  input: {
    padding: 0,
    height: 25,
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.ink,
    includeFontPadding: false,
  },
  tallInput: {
    flex: 1,
    height: undefined,
    marginTop: 8,
    textAlignVertical: 'top',
  },
  track: {width: 56, height: 32, borderRadius: 16, padding: 4},
  trackOn: {alignItems: 'flex-end'},
  knob: {width: 24, height: 24, borderRadius: 12},
  row: {
    height: 62,
    borderRadius: 22,
    paddingLeft: 24,
    paddingRight: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  option: {justifyContent: 'center', paddingHorizontal: 28},
  choices: {flexDirection: 'row', gap: 10},
  choice: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  tag: {
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
});
