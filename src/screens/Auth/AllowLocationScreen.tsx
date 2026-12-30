import React from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import PrimaryButton from '../../components/PrimaryButton';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AllowLocation'>;

export default function AllowLocationScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  // TODO: ask for the phone's location once maps are added.
  const openHome = () => navigation.replace('Home');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40},
      ]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <Image
        source={require('../../assets/images/Auth/location.png')}
        style={styles.image}
      />
      <Text accessibilityRole="header" style={styles.title}>
        Enable Your{'\n'}
        <Text style={styles.accent}>Location</Text>
      </Text>
      <Text style={styles.body}>
        To find students near you, we want to know your current location
      </Text>
      <PrimaryButton
        label="Use current location"
        style={styles.button}
        onPress={openHome}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Skip for now"
        style={styles.skip}
        onPress={openHome}>
        <Text style={styles.body}>Skip for now</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  image: {
    alignSelf: 'center',
    width: 255,
    height: 245,
  },
  title: {
    marginTop: 44,
    textAlign: 'center',
    fontFamily: fonts.headingSemiBold,
    fontSize: 28,
    lineHeight: 42,
    color: colors.textBody,
  },
  accent: {
    color: colors.primary,
  },
  body: {
    marginHorizontal: 30,
    textAlign: 'center',
    fontFamily: fonts.heading,
    fontSize: 14,
    lineHeight: 21,
    color: colors.placeholder,
  },
  button: {
    marginTop: 30,
  },
  skip: {
    height: 48,
    marginTop: 6,
    justifyContent: 'center',
  },
});
