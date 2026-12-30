import React from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {colors} from '../theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  color?: string;
  children: React.ReactNode;
};

export default function BottomSheet({
  visible,
  onClose,
  color = colors.white,
  children,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      transparent
      statusBarTranslucent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}>
      <View style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.backdrop}
          onPress={onClose}
        />
        <View style={[styles.sheet, {backgroundColor: color}]}>
          <View style={styles.grabber} />
          <ScrollView
            contentContainerStyle={[
              styles.content,
              {paddingBottom: insets.bottom + 16},
            ]}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.heroOverlay,
  },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    marginTop: 12,
    borderRadius: 2,
    backgroundColor: colors.primaryFill,
  },
  content: {
    paddingTop: 16,
    paddingHorizontal: 16,
  },
});
