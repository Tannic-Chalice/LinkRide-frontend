import React, {useCallback, useState} from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import ProfileHeader from '../../components/Profile/ProfileHeader';
import ProfileSubHeader from '../../components/Profile/ProfileSubHeader';
import OptionMenu from '../../components/OptionMenu';
import {StandInIcon} from '../../components/StandInIcons';
import {openTab} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {
  Address,
  deleteAddress,
  formatAddress,
  getAddresses,
} from '../../services/addresses';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Addresses'>;

export default function AddressesScreen({navigation}: Props) {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [error, setError] = useState('');
  const [menuFor, setMenuFor] = useState<Address | null>(null);

  // Load again on return, so that a new or edited address shows up.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getAddresses()
        .then(result => {
          if (active) {
            setAddresses(result);
            setError('');
          }
        })
        .catch(e => active && setError(e.message));
      return () => {
        active = false;
      };
    }, []),
  );

  const handleMenu = (option: string) => {
    if (!menuFor) {
      return;
    }
    if (option === 'Edit') {
      navigation.navigate('AddAddress', {addressId: menuFor.id});
      return;
    }
    Alert.alert('Delete address?', `${menuFor.label} will be removed.`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAddress(menuFor.id);
            setAddresses(await getAddresses());
          } catch (e: any) {
            Alert.alert('Could not delete the address', e.message);
          }
        },
      },
    ]);
  };

  return (
    <GradientScreen>
      <ProfileHeader />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <ProfileSubHeader title="Addresses Book" onBack={navigation.goBack} />

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add Addresses"
          style={styles.add}
          onPress={() => navigation.navigate('AddAddress')}>
          <StandInIcon name="plus" size={18} />
          <Text style={styles.addText}>Add Addresses</Text>
          <StandInIcon
            name="chevronRight"
            size={16}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>SAVED ADDRESSES</Text>
          <View style={styles.line} />
        </View>

        {addresses?.map(item => (
          <View key={item.id} style={styles.card}>
            <StandInIcon name="home" size={22} />
            <View style={styles.cardBody}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.address}>{formatAddress(item)}</Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit or delete ${item.label}`}
                  hitSlop={6}
                  style={styles.action}
                  onPress={() => setMenuFor(item)}>
                  <StandInIcon name="more" size={14} />
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Share ${item.label}`}
                  hitSlop={6}
                  style={styles.action}
                  onPress={() => {
                    Share.share({
                      message: `${item.label}: ${formatAddress(item)}`,
                    }).catch(() => {});
                  }}>
                  <StandInIcon name="share" size={12} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
        {(error !== '' || addresses?.length === 0) && (
          <Text style={styles.empty}>{error || 'No saved addresses yet'}</Text>
        )}
      </ScrollView>
      <OptionMenu
        visible={menuFor !== null}
        options={['Edit', 'Delete']}
        onSelect={handleMenu}
        onClose={() => setMenuFor(null)}
      />
      <BottomNav
        active="Profile"
        onTabPress={tab => openTab(navigation, tab)}
      />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 43,
    marginTop: 24,
    marginHorizontal: 22,
    paddingLeft: 25,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
  },
  addText: {
    flex: 1,
    marginLeft: 9,
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginVertical: 24,
    marginHorizontal: 8,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    fontFamily: fonts.form,
    fontSize: 14,
    letterSpacing: 0.5,
    color: colors.placeholder,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    marginHorizontal: 21,
    paddingVertical: 9,
    paddingHorizontal: 19,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
  },
  cardBody: {
    flex: 1,
    marginLeft: 20,
  },
  label: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.black,
  },
  address: {
    marginTop: 3,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 15,
    color: colors.placeholder,
  },
  actions: {
    flexDirection: 'row',
    gap: 13,
    marginTop: 7,
  },
  action: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
