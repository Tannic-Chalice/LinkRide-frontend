import React, {useCallback, useEffect, useState} from 'react';
import {ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import AllTripsIcon from '../assets/images/HomeScreen/Dashboard/allTrips.svg';
import ExpensesIcon from '../assets/images/HomeScreen/Dashboard/expenses.svg';
import JobsIcon from '../assets/images/HomeScreen/Dashboard/jobs.svg';
import NewTripIcon from '../assets/images/HomeScreen/Dashboard/newTrip.svg';
import SupportIcon from '../assets/images/HomeScreen/Dashboard/support.svg';
import BottomNav from '../components/BottomNav';
import DashboardCard from '../components/HomeScreen/DashboardCard';
import Header, {SHEET_OVERLAP} from '../components/HomeScreen/Header';
import {openTab, showComingSoon} from '../navigation/openTab';
import {RootStackParamList} from '../navigation/types';
import {formatAddress, getAddresses} from '../services/addresses';
import {getAuthData} from '../services/storage';
import {colors} from '../theme';

// Placeholder copy from the Figma design, to be replaced per card.
const DESCRIPTION =
  'Start your Trip Today In publishing and graphic design, Lorem ipsum is a placeholder text commonly.';

const CARD_ROWS = [
  [
    {title: 'New Trip', tint: colors.primary, Icon: NewTripIcon},
    {title: 'All Trips', tint: colors.trips, Icon: AllTripsIcon},
  ],
  [
    {title: 'Expenses', tint: colors.expenses, Icon: ExpensesIcon},
    {title: 'Support', tint: colors.support, Icon: SupportIcon},
  ],
  [
    {title: 'Jobs', tint: colors.primary, Icon: JobsIcon},
    // The design has no icon for Ledger yet.
    {title: 'Ledger', tint: colors.primary, Icon: undefined},
  ],
];

// Support has no screen in the design yet.
const SCREENS: Record<
  string,
  | 'NewTripLocation'
  | 'AllTrips'
  | 'Expenses'
  | 'Jobs'
  | 'Ledger'
  | 'Notifications'
  | undefined
> = {
  'New Trip': 'NewTripLocation',
  'All Trips': 'AllTrips',
  Expenses: 'Expenses',
  Jobs: 'Jobs',
  Ledger: 'Ledger',
  Notifications: 'Notifications',
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({navigation}: Props) {
  const [user, setUser] = useState<any>(null);
  const [address, setAddress] = useState('');
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let mounted = true;
    getAuthData().then(data => {
      if (mounted) {
        setUser(data?.user ?? null);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Load again on return, in case the home address was just added or changed.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getAddresses()
        .then(addresses => {
          const home = addresses.find(({label}) => label === 'Home');
          if (active) {
            setAddress(home ? formatAddress(home) : 'Not set');
          }
        })
        .catch(() => active && setAddress('Not available'));
      return () => {
        active = false;
      };
    }, []),
  );

  const openScreen = (title: string) => {
    const screen = SCREENS[title];
    if (screen) {
      navigation.navigate(screen);
    } else {
      showComingSoon(title);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <ScrollView
        bounces={false}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <Header
          name={user?.name ?? ''}
          driverId={user?.driverId ?? '—'}
          vehicleNumber={user?.vehicleNumber ?? '—'}
          address={address}
          online={online}
          onOnlineChange={setOnline}
          onNotificationsPress={() => openScreen('Notifications')}
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.grid}>
            {CARD_ROWS.map(row => (
              <View key={row[0].title} style={styles.row}>
                {row.map(card => (
                  <DashboardCard
                    key={card.title}
                    {...card}
                    description={DESCRIPTION}
                    onPress={() => openScreen(card.title)}
                  />
                ))}
              </View>
            ))}
          </View>

          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
        </View>
      </ScrollView>

      <BottomNav
        active="Home"
        onTabPress={title => openTab(navigation, title)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flexGrow: 1,
  },
  sheet: {
    flexGrow: 1,
    marginTop: -SHEET_OVERLAP,
    paddingTop: 8,
    paddingBottom: 28,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 59,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.handle,
  },
  grid: {
    marginTop: 26,
    paddingHorizontal: 27,
    gap: 25,
  },
  row: {
    flexDirection: 'row',
    gap: 25,
  },
  progressTrack: {
    height: 8,
    marginTop: 40,
    marginHorizontal: 45,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  progressFill: {
    width: '49%',
    height: 8,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
});
