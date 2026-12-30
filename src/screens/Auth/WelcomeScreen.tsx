import React from 'react';
import {Image, StatusBar, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import PrimaryButton from '../../components/PrimaryButton';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({navigation}: Props) {
  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.card}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
        />
        <Text accessibilityRole="header" style={styles.name}>
          LinkRide
        </Text>
        <Text style={styles.tagline}>Start Earning Today</Text>
        <PrimaryButton
          label="Continue"
          variant="white"
          style={styles.button}
          onPress={() => navigation.navigate('Language')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
    backgroundColor: colors.primarySoft,
  },
  card: {
    alignItems: 'center',
    paddingVertical: 90,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  logo: {
    width: 84,
    height: 84,
  },
  name: {
    marginTop: 14,
    fontFamily: fonts.headingBold,
    fontSize: 34,
    lineHeight: 44,
    color: colors.black,
  },
  tagline: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 20,
    lineHeight: 28,
    color: colors.black,
  },
  button: {
    alignSelf: 'stretch',
    marginTop: 40,
  },
});
