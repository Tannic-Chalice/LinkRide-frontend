import React, {useState} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Chip from '../../components/Chip';
import FormScreen from '../../components/NewTrip/FormScreen';
import SectionHeading from '../../components/NewTrip/SectionHeading';
import {DAY_RANGES, RUN_TYPES} from '../../data/newTrip';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NewTripPreferences'>;

const SEATS = [1, 2, 3, 4, 5, 6];

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter(i => i !== item) : [...list, item];

export default function NewTripPreferencesScreen({navigation, route}: Props) {
  // Everything starts selected, as in the design; tapping filters it out.
  const [seats, setSeats] = useState(1);
  const [runTypes, setRunTypes] = useState(RUN_TYPES);
  const [dayRanges, setDayRanges] = useState(DAY_RANGES);

  const handleSubmit = () => {
    if (runTypes.length === 0 || dayRanges.length === 0) {
      Alert.alert(
        'Choose your preferences',
        'Select at least one run type and one day range.',
      );
      return;
    }
    navigation.navigate('SearchingRiders', {
      trip: {...route.params, seats, runTypes, dayRanges},
    });
  };

  return (
    <FormScreen submitLabel="Save/ Update" onSubmit={handleSubmit}>
      <SectionHeading
        title="Seats to Offer"
        description="Choose how many riders you can take, up to your vehicle’s seats."
      />
      <View style={styles.seats}>
        {SEATS.map(count => (
          <Chip
            key={count}
            label={`${count} ${count === 1 ? 'seat' : 'seats'}`}
            selected={count === seats}
            onPress={() => setSeats(count)}
          />
        ))}
      </View>

      <SectionHeading
        title="Run Type Preferences"
        description="Customize your driving experience by filtering your preferred run types to match your needs."
      />
      <View style={styles.runTypes}>
        {RUN_TYPES.map(type => {
          const selected = runTypes.includes(type);
          return (
            <TouchableOpacity
              key={type}
              accessibilityRole="checkbox"
              accessibilityLabel={type}
              accessibilityState={{checked: selected}}
              style={[styles.runType, selected && styles.runTypeSelected]}
              onPress={() => setRunTypes(toggle(runTypes, type))}>
              <Text style={styles.runTypeText}>{type}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <SectionHeading
        title="Select Days"
        description="Choose the specific days that align with your availability, allowing for a flexible and tailored schedule that suits your preferences and commitments."
      />
      <View style={styles.dayRanges}>
        {DAY_RANGES.map(range => {
          const selected = dayRanges.includes(range);
          return (
            <TouchableOpacity
              key={range}
              accessibilityRole="checkbox"
              accessibilityLabel={range}
              accessibilityState={{checked: selected}}
              style={[styles.dayRange, selected && styles.dayRangeSelected]}
              onPress={() => setDayRanges(toggle(dayRanges, range))}>
              <Text style={styles.dayRangeText}>{range}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  seats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
    marginBottom: 23,
    marginHorizontal: 38,
  },
  runTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 20,
    marginTop: 20,
    marginBottom: 23,
    marginHorizontal: 38,
  },
  runType: {
    width: '31%',
    height: 33,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  runTypeSelected: {
    backgroundColor: colors.primaryFill,
  },
  runTypeText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    letterSpacing: 0.1,
    color: colors.black,
  },
  dayRanges: {
    gap: 10,
    marginTop: 26,
    marginHorizontal: 38,
  },
  dayRange: {
    height: 38,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  dayRangeSelected: {
    backgroundColor: colors.primaryFillLight,
  },
  dayRangeText: {
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    letterSpacing: 0.1,
    color: colors.primary,
  },
});
