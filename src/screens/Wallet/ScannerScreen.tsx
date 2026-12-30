import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import GradientScreen from '../../components/GradientScreen';
import {QrArtwork, StandInIcon} from '../../components/StandInIcons';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {scanSampleQr} from '../../services/wallet';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Scanner'>;

// PLACEHOLDER: the camera is not connected yet, so turning on the torch
// pretends to scan a code after a moment, as the Figma prototype does.
const SCAN_MS = 1200;

export default function ScannerScreen({navigation}: Props) {
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!scanning) {
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      const payee = await scanSampleQr();
      if (active) {
        navigation.replace('PayAmount', {payee});
      }
    }, SCAN_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [scanning, navigation]);

  return (
    <GradientScreen>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={12}
          onPress={navigation.goBack}>
          <StandInIcon name="cross" size={20} color={colors.textBody} />
        </TouchableOpacity>
        <Text accessibilityRole="header" style={styles.title}>
          Scan Any QR Code
        </Text>
      </View>
      <View style={styles.body}>
        <QrArtwork />
        <View style={styles.tools}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Torch"
            hitSlop={10}
            accessibilityState={{selected: scanning}}
            onPress={() => setScanning(true)}>
            <StandInIcon
              name="torch"
              size={20}
              color={scanning ? colors.primary : colors.textBody}
            />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Choose from gallery"
            hitSlop={10}
            onPress={() => showComingSoon('Gallery')}>
            <StandInIcon name="image" size={20} color={colors.textBody} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.note}>
        {scanning
          ? 'Scanning...'
          : 'Test mode: tap the torch to scan a sample code.'}
      </Text>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    marginLeft: 26,
  },
  title: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  body: {
    alignItems: 'center',
    marginTop: 160,
  },
  tools: {
    position: 'absolute',
    top: 52,
    right: 29,
    gap: 22,
  },
  note: {
    marginTop: 40,
    marginHorizontal: 30,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
