import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Avatar from '../../components/Avatar';
import PrimaryButton from '../../components/PrimaryButton';
import TripMapScreen from '../../components/TripMapScreen';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'StartTrip'>;

export default function StartTripScreen({navigation, route}: Props) {
  const {request} = route.params;
  const details = [
    ['Going to', request.destination],
    ['Call', request.phone],
    ['Distance', `${request.distanceKm} Km`],
    ['Travel Time', `${request.minutes} minutes`],
  ];

  return (
    <TripMapScreen onBack={navigation.goBack}>
      <View style={styles.avatar}>
        <Avatar name={request.name} size={66} />
      </View>
      <Text accessibilityRole="header" style={styles.name}>
        {request.name}
      </Text>
      <View style={styles.card}>
        {details.map(([label, value]) => (
          <View key={label} style={styles.detail}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Cancel"
        style={styles.cancel}
        onPress={navigation.goBack}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
      <PrimaryButton
        label="Confirm"
        style={styles.confirm}
        onPress={() => navigation.replace('TripStarted', {request})}
      />
    </TripMapScreen>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignSelf: 'center',
    marginTop: -33,
  },
  name: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.black,
  },
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    marginTop: 10,
    marginHorizontal: 8,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
  },
  detail: {
    width: '50%',
    alignItems: 'center',
  },
  label: {
    fontFamily: fonts.formMedium,
    fontSize: 17,
    lineHeight: 23,
    color: colors.black,
  },
  value: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.black,
  },
  cancel: {
    height: 46,
    marginTop: 14,
    marginHorizontal: 45,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  cancelText: {
    fontFamily: fonts.formMedium,
    fontSize: 18,
    color: colors.required,
  },
  confirm: {
    height: 46,
    marginTop: 10,
    marginHorizontal: 45,
  },
});
