import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import WhiteScreen from '../../components/WhiteScreen';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AllTrips'>;

// TODO(backend): list the user's trips. The design only has this empty state.
export default function AllTripsScreen({navigation}: Props) {
  return (
    <WhiteScreen title="All Trips" onBack={() => navigation.navigate('Home')}>
      <View style={styles.chip}>
        <Text style={styles.chipText}>All Trips</Text>
      </View>
      <View style={styles.empty}>
        <Text style={styles.title}>You have no ride history yet</Text>
        <Text style={styles.subtitle}>Go for your first ride</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Ride now"
          style={styles.button}
          onPress={() => navigation.navigate('NewTripLocation')}>
          <Text style={styles.buttonText}>Ride now!</Text>
        </TouchableOpacity>
      </View>
    </WhiteScreen>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    marginTop: 20,
    marginLeft: 66,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  chipText: {
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 16,
    color: colors.white,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  title: {
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.handle,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: fonts.form,
    fontSize: 16,
    lineHeight: 20,
    color: colors.handle,
  },
  button: {
    marginTop: 32,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 24,
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: fonts.form,
    fontSize: 17,
    color: colors.primary,
  },
});
