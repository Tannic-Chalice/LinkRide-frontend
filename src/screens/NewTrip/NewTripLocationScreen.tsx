import React, {useEffect, useRef, useState} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import AddressSelectedIcon from '../../assets/images/NewTrip/addressSelected.svg';
import DetectLocationIcon from '../../assets/images/NewTrip/detectLocation.svg';
import FormScreen from '../../components/NewTrip/FormScreen';
import OrDivider from '../../components/NewTrip/OrDivider';
import SearchField from '../../components/NewTrip/SearchField';
import SectionHeading from '../../components/NewTrip/SectionHeading';
import {STATES} from '../../data/newTrip';
import {RootStackParamList} from '../../navigation/types';
import {findPlace, Place} from '../../services/places';
import {getSavedAddress} from '../../services/trips';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NewTripLocation'>;

export default function NewTripLocationScreen({navigation}: Props) {
  const [savedAddress, setSavedAddress] = useState<Place | null>(null);
  const [useSaved, setUseSaved] = useState(true);
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [destination, setDestination] = useState('');
  const searching = useRef(false);

  useEffect(() => {
    let mounted = true;
    // Without a saved address, the pickup can still be typed in.
    getSavedAddress()
      .then(address => mounted && setSavedAddress(address))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const usingSaved = useSaved && savedAddress !== null;

  const handleSubmit = async () => {
    const typed = [area, city, state].map(text => text.trim());
    if (!usingSaved && typed.includes('')) {
      Alert.alert(
        'Choose a pickup',
        'Select your saved address, or enter an area, a city and a state.',
      );
      return;
    }
    if (!destination.trim()) {
      Alert.alert('Choose a destination', 'Enter where you are going.');
      return;
    }
    if (searching.current) {
      return;
    }
    searching.current = true;
    try {
      const [pickup, drop] = await Promise.all([
        usingSaved ? savedAddress : findPlace(typed.join(', ')),
        findPlace(destination.trim()),
      ]);
      // A typed address can match only roughly, so check before using it.
      Alert.alert(
        'Are these places right?',
        `From: ${pickup.address}\n\nTo: ${drop.address}`,
        [
          {text: 'Change', style: 'cancel'},
          {
            text: 'Continue',
            onPress: () =>
              navigation.navigate('NewTripDate', {pickup, destination: drop}),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert('Could not find the place', error.message);
    } finally {
      searching.current = false;
    }
  };

  return (
    <FormScreen submitLabel="Submit" onSubmit={handleSubmit}>
      <SectionHeading
        title="Find Location to Ride"
        description="Select where you start from, and we’ll show your trip to nearby riders."
      />

      {savedAddress !== null && (
        <TouchableOpacity
          accessibilityRole="radio"
          accessibilityLabel="Saved address"
          accessibilityState={{checked: usingSaved}}
          activeOpacity={0.7}
          style={styles.address}
          onPress={() => setUseSaved(true)}>
          <View style={styles.addressBody}>
            <Text style={styles.addressLabel}>Address</Text>
            <Text style={styles.addressText}>{savedAddress.address}</Text>
          </View>
          {usingSaved ? (
            <AddressSelectedIcon />
          ) : (
            <View style={styles.addressUnselected} />
          )}
        </TouchableOpacity>
      )}

      <View style={styles.divider}>
        <OrDivider />
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Auto detect my location"
        style={styles.detect}
        // TODO: needs a location library and the Android location permission.
        onPress={() =>
          Alert.alert('Auto detect', 'Location detection is coming soon.')
        }>
        <DetectLocationIcon />
        <Text style={styles.detectText}>Auto detect my location</Text>
      </TouchableOpacity>

      <View style={styles.divider}>
        <OrDivider />
      </View>

      <SectionHeading
        title="Add your Choice Address/Location"
        description="Enter your preferred pickup location to personalize recommendations for the best riding experience."
      />

      <View style={styles.fields}>
        <SearchField
          label="Pick Your State"
          placeholder="Enter your Preferred State"
          options={STATES}
          value={state}
          onChangeText={text => {
            setUseSaved(false);
            setState(text);
          }}
        />
        <SearchField
          label="Pick State Cities"
          placeholder="Enter your Preferred City"
          value={city}
          onChangeText={text => {
            setUseSaved(false);
            setCity(text);
          }}
        />
        <SearchField
          label="Pickup Area or Landmark"
          placeholder="Enter your Pickup Area"
          value={area}
          onChangeText={text => {
            setUseSaved(false);
            setArea(text);
          }}
        />
      </View>

      <View style={styles.destination}>
        <SectionHeading
          title="Where are you going?"
          description="Enter the place, area and city, so that riders on your way can find you."
        />
      </View>
      <View style={styles.fields}>
        <SearchField
          label="Destination"
          placeholder="Place, Area, City"
          value={destination}
          onChangeText={setDestination}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  address: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 67,
    marginTop: 14,
    marginHorizontal: 28,
    paddingLeft: 9,
    paddingRight: 7,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: colors.primaryFill,
  },
  addressBody: {
    flex: 1,
    alignSelf: 'flex-start',
    marginRight: 12,
  },
  addressLabel: {
    fontFamily: fonts.headingMedium,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0.1,
    color: colors.black,
    includeFontPadding: false,
  },
  addressText: {
    marginLeft: 11,
    fontFamily: fonts.heading,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0.1,
    color: colors.black,
    includeFontPadding: false,
  },
  addressUnselected: {
    width: 21,
    height: 21,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 10.5,
  },
  divider: {
    marginVertical: 16,
  },
  detect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 33,
    marginHorizontal: 40,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  detectText: {
    marginLeft: 5,
    fontFamily: fonts.heading,
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: 0.1,
    color: colors.black,
    includeFontPadding: false,
  },
  destination: {
    marginTop: 30,
  },
  fields: {
    marginTop: 23,
    gap: 14,
  },
});
