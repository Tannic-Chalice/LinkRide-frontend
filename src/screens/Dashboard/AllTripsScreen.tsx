import React, {useCallback, useState} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import WhiteScreen from '../../components/WhiteScreen';
import {RootStackParamList} from '../../navigation/types';
import {cancelTrip, getTrips, Trip} from '../../services/trips';
import {colors, fonts} from '../../theme';
import {formatDateTime} from '../../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'AllTrips'>;

function TripCard({trip, onCancel}: {trip: Trip; onCancel: () => void}) {
  return (
    <View style={styles.card}>
      <Text style={styles.route}>
        {trip.from} → {trip.to}
      </Text>
      <Text style={styles.detail}>{formatDateTime(trip.departure)}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.detail}>
          {trip.role} · {trip.status}
        </Text>
        {trip.canCancel && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Cancel trip to ${trip.to}`}
            hitSlop={10}
            onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// The design only has the empty state.
export default function AllTripsScreen({navigation}: Props) {
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getTrips()
        .then(result => {
          if (active) {
            setTrips(result);
            setError('');
          }
        })
        .catch(e => active && setError(e.message));
      return () => {
        active = false;
      };
    }, []),
  );

  const handleCancel = (trip: Trip) =>
    Alert.alert(
      'Cancel this trip?',
      trip.role === 'Driving'
        ? 'Every rider on it will be told that it is cancelled.'
        : 'The driver will be told that you are not coming.',
      [
        {text: 'Keep', style: 'cancel'},
        {
          text: 'Cancel trip',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelTrip(trip);
              setTrips(await getTrips());
            } catch (e: any) {
              Alert.alert('Could not cancel the trip', e.message);
            }
          },
        },
      ],
    );

  return (
    <WhiteScreen title="All Trips" onBack={() => navigation.navigate('Home')}>
      <View style={styles.chip}>
        <Text style={styles.chipText}>All Trips</Text>
      </View>
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {trips !== null && trips.length > 0 && error === '' && (
        <FlatList
          data={trips}
          keyExtractor={({id}) => id}
          renderItem={({item}) => (
            <TripCard trip={item} onCancel={() => handleCancel(item)} />
          )}
          contentContainerStyle={styles.list}
        />
      )}
      {trips?.length === 0 && error === '' && (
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
      )}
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
  list: {
    gap: 14,
    padding: 18,
  },
  card: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.white,
    elevation: 4,
  },
  route: {
    fontFamily: fonts.formSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.black,
  },
  detail: {
    marginTop: 6,
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelText: {
    marginTop: 6,
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.required,
  },
  error: {
    marginTop: 60,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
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
