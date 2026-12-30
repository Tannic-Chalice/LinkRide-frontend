import React, {createContext, useCallback, useEffect, useRef} from 'react';
import {
  EmitterSubscription,
  Keyboard,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {colors, fonts} from '../../theme';

// Lets a field scroll itself to the top of the form, clear of the keyboard.
export const ScrollToFieldContext = createContext<(field: View) => void>(
  () => {},
);

type Props = {
  children: React.ReactNode;
  submitLabel: string;
  onSubmit: () => void;
};

export default function FormScreen({children, submitLabel, onSubmit}: Props) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const offset = useRef(0);
  const keyboardListener = useRef<EmitterSubscription>();

  useEffect(() => () => keyboardListener.current?.remove(), []);

  const scrollToField = useCallback(
    (field: View) => {
      const scroll = () =>
        field.measureInWindow((_x, y) =>
          scrollRef.current?.scrollTo({
            y: offset.current + y - insets.top - 20,
          }),
        );

      keyboardListener.current?.remove();
      if (Keyboard.isVisible()) {
        scroll();
        return;
      }
      // The form can only scroll far enough once the keyboard has resized it.
      keyboardListener.current = Keyboard.addListener('keyboardDidShow', () => {
        keyboardListener.current?.remove();
        requestAnimationFrame(scroll);
      });
    },
    [insets.top],
  );

  return (
    <ScrollView
      ref={scrollRef}
      scrollEventThrottle={16}
      onScroll={event => {
        offset.current = event.nativeEvent.contentOffset.y;
      }}
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + 85,
        paddingBottom: insets.bottom + 40,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <ScrollToFieldContext.Provider value={scrollToField}>
        {children}
      </ScrollToFieldContext.Provider>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        style={styles.submit}
        onPress={onSubmit}>
        <Text style={styles.submitText}>{submitLabel}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  submit: {
    height: 55,
    marginTop: 30,
    marginHorizontal: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  submitText: {
    fontFamily: fonts.form,
    fontSize: 16,
    color: colors.white,
  },
});
