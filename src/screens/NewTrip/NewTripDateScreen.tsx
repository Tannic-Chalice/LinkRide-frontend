import React, {useState} from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Calendar from '../../components/NewTrip/Calendar';
import FormScreen from '../../components/NewTrip/FormScreen';
import OrDivider from '../../components/NewTrip/OrDivider';
import SectionHeading from '../../components/NewTrip/SectionHeading';
import {RootStackParamList} from '../../navigation/types';
import {toDeparture} from '../../services/trips';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NewTripDate'>;

const TIME_PATTERN = /^([01]?\d|2[0-3]):[0-5]\d$/;

export default function NewTripDateScreen({navigation, route}: Props) {
  const [immediate, setImmediate] = useState(false);
  const [days, setDays] = useState<string[]>([]);
  const [time, setTime] = useState('');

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
    if (!immediate) {
      if (!TIME_PATTERN.test(time.trim())) {
        Alert.alert(
          'Enter a departure time',
          'Use the 24-hour clock, such as 08:15 or 16:30.',
        );
        return;
      }
      // The days are sorted, so only the first can already be over.
      if (toDeparture(days[0], time.trim()).getTime() <= Date.now()) {
        Alert.alert('Choose a later time', 'That time has already passed.');
        return;
      }
    }
    navigation.navigate('NewTripPreferences', {
      ...route.params,
      dates: immediate ? 'immediate' : days,
      time: immediate ? '' : time.trim(),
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

      {!immediate && (
        <View style={styles.time}>
          <SectionHeading
            title="Departure Time"
            description="Use the 24-hour clock. It applies to every date you pick."
          />
          <TextInput
            accessibilityLabel="Departure time"
            style={styles.timeInput}
            placeholder="08:15"
            placeholderTextColor={colors.placeholder}
            value={time}
            onChangeText={setTime}
            maxLength={5}
          />
        </View>
      )}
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
  time: {
    marginTop: 30,
  },
  timeInput: {
    height: 40,
    marginTop: 14,
    marginHorizontal: 40,
    padding: 0,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    textAlign: 'center',
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    color: colors.black,
  },
});
