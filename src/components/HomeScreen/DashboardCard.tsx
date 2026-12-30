import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SvgProps} from 'react-native-svg';

import {colors, fonts} from '../../theme';

type Props = {
  title: string;
  description: string;
  tint: string;
  Icon?: React.FC<SvgProps>;
  onPress: () => void;
};

export default function DashboardCard({
  title,
  description,
  tint,
  Icon,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={title}
      activeOpacity={0.7}
      style={styles.card}
      onPress={onPress}>
      <View style={styles.heading}>
        <View style={styles.tile}>
          <View style={[styles.tileTint, {backgroundColor: tint}]} />
          {Icon && <Icon />}
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <Text style={styles.description} textBreakStrategy="simple">
        {description}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 106,
    paddingTop: 9,
    paddingLeft: 10,
    paddingRight: 4,
    paddingBottom: 9,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
    elevation: 4,
    shadowColor: colors.textMuted,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tile: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTint: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
    opacity: 0.1,
  },
  title: {
    flex: 1,
    marginLeft: 13,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  description: {
    maxWidth: 126,
    marginTop: 10,
    fontFamily: fonts.bodyBold,
    fontSize: 5,
    lineHeight: 10,
    color: colors.textStrong,
  },
});
