import React, {useState} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Calendar from '../../components/NewTrip/Calendar';
import FormScreen from '../../components/NewTrip/FormScreen';
import OrDivider from '../../components/NewTrip/OrDivider';
import SectionHeading from '../../components/NewTrip/SectionHeading';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NewTripDate'>;

export default function NewTripDateScreen({navigation, route}: Props) {
  const [immediate, setImmediate] = useState(false);
  const [days, setDays] = useState<string[]>([]);

  const toggleDay = (day: string) => {
    setImmediate(false);
    setDays(current =>
      current.includes(day)
        ? current.filter(d => d !== day)
        : [...current, day].sort(),
    );
  };

  const handleSubmit = () => {
    if (!immediate && days.length === 0) {
      Alert.alert('Choose a date', 'Pick Immediately or at least one date.');
      return;
    }
    navigation.navigate('NewTripPreferences', {
      location: route.params.location,
      dates: immediate ? 'immediate' : days,
    });
  };

  return (
    <FormScreen submitLabel="Submit" onSubmit={handleSubmit}>
      <SectionHeading
        title="Availability Date for Riding"
        description="Specify your preferred date for availability to streamline ride scheduling and matching."
      />

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Immediately"
        accessibilityState={{selected: immediate}}
        style={[styles.immediate, immediate && styles.immediateSelected]}
        onPress={() => {
          setImmediate(!immediate);
          setDays([]);
        }}>
        <Text style={styles.immediateText}>Immediately</Text>
      </TouchableOpacity>

      <View style={styles.divider}>
        <OrDivider />
      </View>

      <SectionHeading
        title="Choose Preferred Ride Date"
        description="Pick Your Ideal Ride Date for Convenience."
      />
      <View style={styles.calendar}>
        <Calendar selected={days} onToggle={toggleDay} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  immediate: {
    height: 40,
    marginTop: 33,
    marginHorizontal: 40,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  immediateSelected: {
    backgroundColor: colors.primaryFill,
  },
  immediateText: {
    fontFamily: fonts.formSemiBold,
    fontSize: 14,
    letterSpacing: 0.1,
    color: colors.primary,
  },
  divider: {
    marginTop: 36,
    marginBottom: 41,
  },
  calendar: {
    marginTop: 26,
  },
});
