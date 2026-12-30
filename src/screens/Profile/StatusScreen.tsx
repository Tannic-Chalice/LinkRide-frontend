import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import IdleIcon from '../../assets/images/Profile/account.svg';
import DrivingIcon from '../../assets/images/Profile/driving.svg';
import SleepingIcon from '../../assets/images/Profile/sleeping.svg';
import BottomNav from '../../components/BottomNav';
import GradientScreen from '../../components/GradientScreen';
import ProfileHeader from '../../components/Profile/ProfileHeader';
import ProfileSubHeader from '../../components/Profile/ProfileSubHeader';
import ToggleSwitch from '../../components/ToggleSwitch';
import {openTab} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {DriverStatus, getStatus, saveStatus} from '../../services/profile';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Status'>;

const OPTIONS: {status: DriverStatus; Icon: typeof IdleIcon}[] = [
  {status: 'Idle', Icon: IdleIcon},
  {status: 'Sleeping', Icon: SleepingIcon},
  {status: 'Driving', Icon: DrivingIcon},
];

export default function StatusScreen({navigation}: Props) {
  const [current, setCurrent] = useState<DriverStatus | null>(null);

  useEffect(() => {
    let mounted = true;
    getStatus().then(status => {
      if (mounted) {
        setCurrent(status);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // One status is always on, so choosing another switches the rest off.
  const select = (status: DriverStatus) => {
    setCurrent(status);
    saveStatus(status);
  };

  return (
    <GradientScreen>
      <ProfileHeader />
      <ScrollView showsVerticalScrollIndicator={false}>
        <ProfileSubHeader title="Status" onBack={navigation.goBack} />

        {OPTIONS.map(({status, Icon}) => (
          <View key={status} style={styles.item}>
            <View style={styles.icon}>
              <Icon />
            </View>
            <Text style={[styles.text, styles.itemText]}>{status}</Text>
            <ToggleSwitch
              label={status}
              onColor={colors.primary}
              value={current === status}
              onValueChange={() => select(status)}
            />
          </View>
        ))}
      </ScrollView>
      <BottomNav
        active="Profile"
        onTabPress={tab => openTab(navigation, tab)}
      />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 57,
    paddingLeft: 32,
    paddingRight: 29,
  },
  icon: {
    width: 24,
    alignItems: 'center',
  },
  itemText: {
    flex: 1,
    marginLeft: 16,
  },
  text: {
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
