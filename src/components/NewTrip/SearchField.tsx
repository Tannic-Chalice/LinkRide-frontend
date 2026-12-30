import React, {useContext, useRef, useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import SearchIcon from '../../assets/images/NewTrip/search.svg';
import {colors, fonts} from '../../theme';
import {ScrollToFieldContext} from './FormScreen';

type Props = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  options?: string[];
};

const MAX_SUGGESTIONS = 4;

export default function SearchField({
  label,
  placeholder,
  value,
  onChangeText,
  options = [],
}: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<View>(null);
  const scrollToField = useContext(ScrollToFieldContext);

  const query = value.trim().toLowerCase();
  const suggestions =
    open && query
      ? options
          .filter(option => option.toLowerCase().includes(query))
          .slice(0, MAX_SUGGESTIONS)
      : [];

  return (
    <View ref={containerRef} collapsable={false}>
      <Text style={styles.label}>
        {label}
        <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.field}>
        <SearchIcon />
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          value={value}
          onFocus={() =>
            containerRef.current && scrollToField(containerRef.current)
          }
          onChangeText={text => {
            setOpen(true);
            onChangeText(text);
          }}
          autoCapitalize="words"
          autoCorrect={false}
        />
      </View>
      {suggestions.map(option => (
        <TouchableOpacity
          key={option}
          accessibilityRole="button"
          accessibilityLabel={option}
          style={styles.suggestion}
          onPress={() => {
            setOpen(false);
            onChangeText(option);
          }}>
          <Text style={styles.suggestionText}>{option}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginLeft: 23,
    marginBottom: 7,
    fontFamily: fonts.formMedium,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.black,
  },
  required: {
    color: colors.required,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 33,
    marginHorizontal: 40,
    paddingLeft: 27,
    paddingRight: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    height: 33,
    marginLeft: 5,
    padding: 0,
    fontFamily: fonts.form,
    fontSize: 14,
    letterSpacing: 0.1,
    color: colors.black,
  },
  suggestion: {
    minHeight: 40,
    marginHorizontal: 52,
    paddingHorizontal: 15,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionText: {
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.black,
  },
});
