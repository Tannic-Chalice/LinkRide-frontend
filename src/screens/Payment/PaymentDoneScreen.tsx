import React from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {StandInIcon} from '../../components/StandInIcons';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentDone'>;

export default function PaymentDoneScreen({navigation, route}: Props) {
  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <StandInIcon name="done" size={92} />
      <Text accessibilityRole="header" style={styles.title}>
        Payment{'\n'}Completed
      </Text>
      <Text style={styles.note}>Test payment. No real money was moved.</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="View Receipt"
        style={styles.link}
        onPress={() => navigation.replace('Receipt', route.params)}>
        <Text style={styles.linkText}>View Receipt</Text>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back to Wallet"
        style={styles.link}
        onPress={() => navigation.navigate('Wallet')}>
        <Text style={styles.linkText}>Back to Wallet</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.primarySoft,
  },
  title: {
    marginTop: 16,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 32,
    lineHeight: 40,
    color: colors.black,
  },
  note: {
    marginTop: 12,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textTertiary,
  },
  link: {
    height: 48,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: fonts.formMedium,
    fontSize: 15,
    color: colors.black,
  },
});
