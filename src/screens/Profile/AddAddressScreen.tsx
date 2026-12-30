import React, {useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import BackHeader from '../../components/BackHeader';
import Chip from '../../components/Chip';
import GradientScreen from '../../components/GradientScreen';
import MapPlaceholder from '../../components/MapPlaceholder';
import PrimaryButton from '../../components/PrimaryButton';
import {StandInIcon} from '../../components/StandInIcons';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {
  ADDRESS_LABELS,
  AddressDraft,
  formatAddress,
  getAddresses,
  saveAddress,
} from '../../services/addresses';
import {findPlace, Place} from '../../services/places';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddAddress'>;

const FIELDS = [
  {
    key: 'building',
    label: 'Flat / House no / Floor / Building*',
    icon: 'home',
  },
  {key: 'area', label: 'Area / Sector / Locality*', icon: 'area'},
  {key: 'landmark', label: 'Nearby landmark (optional)', icon: 'pin'},
] as const;

export default function AddAddressScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const addressId = route.params?.addressId;
  // A new address starts on the map; editing goes straight to the form.
  const [formOpen, setFormOpen] = useState(addressId !== undefined);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<AddressDraft>({
    label: ADDRESS_LABELS[0],
    building: '',
    area: '',
    landmark: '',
  });

  useEffect(() => {
    if (!addressId) {
      return;
    }
    let mounted = true;
    getAddresses()
      .then(addresses => {
        const saved = addresses.find(({id}) => id === addressId);
        if (mounted && saved) {
          const {label, building, area, landmark} = saved;
          setDraft({label, building, area, landmark});
        }
      })
      .catch(
        error =>
          mounted && Alert.alert('Could not load the address', error.message),
      );
    return () => {
      mounted = false;
    };
  }, [addressId]);

  const save = async (address: AddressDraft, place: Place) => {
    setSaving(true);
    try {
      await saveAddress(address, place, addressId);
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Could not save the address', error.message);
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const building = draft.building.trim();
    const area = draft.area.trim();
    if (!building || !area) {
      Alert.alert(
        'Complete the address',
        'Enter both the building and the area.',
      );
      return;
    }
    const address = {
      label: draft.label,
      building,
      area,
      landmark: draft.landmark.trim(),
    };
    setSaving(true);
    try {
      const place = await findPlace(formatAddress(address));
      // The match can be rough, and trips use its position, so check it first.
      Alert.alert('Is this the right place?', place.address, [
        {text: 'Change', style: 'cancel'},
        {text: 'Save', onPress: () => save(address, place)},
      ]);
    } catch (error: any) {
      Alert.alert('Could not find the address', error.message);
    }
    setSaving(false);
  };

  return (
    <GradientScreen>
      <BackHeader
        title={addressId ? 'Edit address' : 'Confirm your location'}
        onBack={navigation.goBack}
      />
      <View style={styles.map}>
        <MapPlaceholder />
        {!formOpen && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Use current location"
            style={styles.locate}
            onPress={() => showComingSoon('Use current location')}>
            <StandInIcon name="target" size={20} />
            <Text style={styles.locateText}>Use current location</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={[styles.sheet, formOpen && styles.sheetOpen]}>
        <ScrollView
          contentContainerStyle={[
            styles.sheetContent,
            {paddingBottom: insets.bottom + 20},
          ]}
          keyboardShouldPersistTaps="handled">
          {formOpen ? (
            <>
              <Text style={styles.heading}>Enter Complete address</Text>
              <View style={styles.labels}>
                {ADDRESS_LABELS.map(label => (
                  <Chip
                    key={label}
                    label={label}
                    selected={draft.label === label}
                    onPress={() => setDraft({...draft, label})}
                  />
                ))}
              </View>
              {FIELDS.map(({key, label, icon}) => (
                <View key={key} style={styles.field}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <View style={styles.inputRow}>
                    <StandInIcon name={icon} size={18} color={colors.black} />
                    <TextInput
                      accessibilityLabel={label}
                      style={styles.input}
                      value={draft[key]}
                      onChangeText={value => setDraft({...draft, [key]: value})}
                    />
                  </View>
                </View>
              ))}
              <PrimaryButton
                label="Save and Submit"
                disabled={saving}
                style={styles.button}
                onPress={handleSave}
              />
            </>
          ) : (
            <PrimaryButton
              label="Enter Complete Address"
              style={styles.button}
              onPress={() => setFormOpen(true)}
            />
          )}
        </ScrollView>
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
    // Keeps the sheet below the title when the keyboard is open.
    minHeight: 24,
    marginTop: 14,
    marginBottom: -24,
    overflow: 'hidden',
  },
  locate: {
    position: 'absolute',
    bottom: 42,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 42,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    backgroundColor: colors.white,
  },
  locateText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.black,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.primarySoft,
  },
  sheetOpen: {
    flexShrink: 1,
    minHeight: '60%',
  },
  sheetContent: {
    paddingTop: 22,
    paddingHorizontal: 22,
  },
  heading: {
    fontFamily: fonts.formMedium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.black,
  },
  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  field: {
    marginTop: 16,
  },
  fieldLabel: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textBody,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 42,
    marginTop: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.calendarLine,
    borderRadius: 6,
  },
  input: {
    flex: 1,
    height: 40,
    padding: 0,
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.black,
  },
  button: {
    marginTop: 24,
    marginHorizontal: 16,
  },
});
