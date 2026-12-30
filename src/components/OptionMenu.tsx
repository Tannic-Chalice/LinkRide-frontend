import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {colors, fonts} from '../theme';

type Props = {
  visible: boolean;
  options: string[];
  onSelect: (option: string) => void;
  onClose: () => void;
};

export default function OptionMenu({
  visible,
  options,
  onSelect,
  onClose,
}: Props) {
  return (
    <Modal
      transparent
      statusBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close"
        style={styles.backdrop}
        onPress={onClose}>
        <View style={styles.menu}>
          {options.map(option => (
            <TouchableOpacity
              key={option}
              accessibilityRole="button"
              accessibilityLabel={option}
              style={styles.item}
              onPress={() => {
                onClose();
                onSelect(option);
              }}>
              <Text style={styles.text}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.heroOverlay,
  },
  menu: {
    width: 240,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  item: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fonts.formMedium,
    fontSize: 15,
    color: colors.black,
  },
});
