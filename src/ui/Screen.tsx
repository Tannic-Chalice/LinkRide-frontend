import React, {ReactNode, useEffect, useRef, useState} from 'react';
import {
  Keyboard,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BottomNav, {NAV_SPACE, Tab} from './BottomNav';
import {RoundButton} from './Button';
import {Txt} from './Text';
import {colors, textOn} from './theme';

type Props = {
  color: string;
  children?: ReactNode;
  // Shows the round back button. Pass a function to do something else.
  back?: boolean | (() => void);
  // Shown to the right of the back button.
  right?: ReactNode;
  // Stays at the bottom while the rest scrolls.
  footer?: ReactNode;
  // Shows the bottom bar with this tab lit.
  tab?: Tab | 'none';
  // A short message shown over the top of the screen.
  toast?: string;
  scroll?: boolean;
  onRefresh?: () => Promise<unknown>;
  // Drawn behind the content.
  behind?: ReactNode;
  // The top of the screen is a map, which is always light.
  overMap?: boolean;
};

// The keyboard leaves little room, so while it is open the footer scrolls with
// the rest instead of covering the fields.
const useKeyboard = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
};

const Screen = ({
  color,
  children,
  back,
  right,
  footer,
  tab,
  toast,
  scroll = true,
  onRefresh,
  behind,
  overMap,
}: Props) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const typing = useKeyboard() && scroll;
  const dark = !overMap && textOn(color) === colors.white;

  // The status bar belongs to whichever screen is in front.
  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle(dark ? 'light-content' : 'dark-content');
      StatusBar.setTranslucent(true);
      StatusBar.setBackgroundColor('transparent');
    }, [dark]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  };

  const header = (back || right) && (
    <View style={styles.header}>
      {back ? (
        <RoundButton
          icon="back"
          label="Back"
          color={dark ? colors.white : colors.ink}
          onPress={
            typeof back === 'function' ? back : () => navigation.goBack()
          }
        />
      ) : (
        <View />
      )}
      {right}
    </View>
  );
  const bottom = footer && (
    <View
      style={[
        styles.footer,
        {
          paddingBottom: tab
            ? NAV_SPACE + insets.bottom + 8
            : 28 + insets.bottom,
        },
      ]}>
      {footer}
    </View>
  );
  const content = (
    <>
      {header}
      {children}
    </>
  );
  const padding = {
    paddingTop: Math.max(insets.top, 24) + 12,
    paddingBottom: tab && !footer ? NAV_SPACE + insets.bottom : 20,
  };

  return (
    <View style={[styles.fill, {backgroundColor: color}]}>
      {overMap && <View style={StyleSheet.absoluteFill}>{behind}</View>}
      {scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[styles.content, padding]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh && (
              <RefreshControl refreshing={refreshing} onRefresh={refresh} />
            )
          }>
          {behind}
          {content}
          {typing && <View style={styles.inline}>{bottom}</View>}
        </ScrollView>
      ) : (
        <View
          style={[styles.fill, styles.content, padding]}
          pointerEvents="box-none">
          {content}
        </View>
      )}
      {!typing && bottom}
      {tab && !typing && <BottomNav active={tab} />}
      {!!toast && (
        <View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[styles.toast, {top: insets.top + 64}]}>
          <Txt size={13} weight="semibold" color={colors.white} center>
            {toast}
          </Txt>
        </View>
      )}
    </View>
  );
};

// A message that goes away by itself. `show` also takes a caught error.
export const useToast = () => {
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (message: unknown) => {
    clearTimeout(timer.current);
    setToast(message instanceof Error ? message.message : String(message));
    timer.current = setTimeout(() => setToast(''), 4000);
  };
  return {toast, show};
};

// Runs one action at a time and shows what went wrong, if anything.
export const useAction = () => {
  const {toast, show} = useToast();
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const run = async (
    action: () => Promise<unknown>,
    onError?: (error: Error) => boolean | void,
  ) => {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      if (mounted.current && !onError?.(error as Error)) {
        show(error);
      }
    } finally {
      running.current = false;
      if (mounted.current) {
        setBusy(false);
      }
    }
  };
  return {toast, show, busy, run};
};

const styles = StyleSheet.create({
  fill: {flex: 1},
  content: {flexGrow: 1, paddingHorizontal: 20},
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  footer: {paddingHorizontal: 20, paddingTop: 12, gap: 12},
  inline: {marginHorizontal: -20},
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    minHeight: 52,
    borderRadius: 26,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
});

export default Screen;
