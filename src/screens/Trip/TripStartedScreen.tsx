import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Avatar from '../../components/Avatar';
import SlideToConfirm from '../../components/SlideToConfirm';
import {StandInIcon} from '../../components/StandInIcons';
import TripMapScreen from '../../components/TripMapScreen';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {finishRide} from '../../services/jobs';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'TripStarted'>;

export default function TripStartedScreen({navigation, route}: Props) {
  const {request} = route.params;

  // TODO: the design has proof and payment screens between here and the rating.
  const handleFinish = async () => {
    await finishRide(request.id);
    navigation.reset({
      index: 1,
      routes: [
        {name: 'Home'},
        {name: 'RateTrip', params: {name: request.name}},
      ],
    });
  };

  return (
    <TripMapScreen onBack={() => navigation.navigate('Home')}>
      <View style={styles.person}>
        <Avatar name={request.name} size={56} />
        <View style={styles.personText}>
          <Text accessibilityRole="header" style={styles.name}>
            {request.name}
          </Text>
          <Text style={styles.rating}>{request.rating}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <StandInIcon name="clock" size={22} />
        <View style={styles.rowText}>
          <Text style={styles.label}>Your travel time</Text>
          <Text style={styles.value}>{request.minutes} minutes</Text>
        </View>
      </View>
      <View style={styles.row}>
        <StandInIcon name="pin" size={22} />
        <View style={styles.rowText}>
          <Text style={styles.label}>Pickup address</Text>
          <Text style={styles.value}>{request.pickup}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Call ${request.name}`}
          style={styles.call}
          onPress={() => showComingSoon('Voice call')}>
          <StandInIcon name="phone" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
      <Text style={styles.slideText}>Slide to finish the ride...</Text>
      <View style={styles.slider}>
        <SlideToConfirm label="Finish the ride" onConfirm={handleFinish} />
      </View>
    </TripMapScreen>
  );
}

const styles = StyleSheet.create({
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 26,
    marginHorizontal: 20,
  },
  personText: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  rating: {
    fontFamily: fonts.formMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginLeft: 36,
    marginRight: 20,
  },
  rowText: {
    flex: 1,
    marginHorizontal: 14,
  },
  label: {
    fontFamily: fonts.form,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  call: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  slideText: {
    marginTop: 26,
    marginLeft: 24,
    fontFamily: fonts.form,
    fontSize: 17,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  slider: {
    marginTop: 12,
    marginHorizontal: 22,
  },
});
