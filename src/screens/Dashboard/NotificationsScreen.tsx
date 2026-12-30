import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {StandInIcon} from '../../components/StandInIcons';
import WhiteScreen from '../../components/WhiteScreen';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

// TODO(backend): list notifications. The design only has this empty state.
export default function NotificationsScreen({navigation}: Props) {
  return (
    <WhiteScreen title="Notifications" onBack={navigation.goBack}>
      <View style={styles.empty}>
        <StandInIcon name="message" size={56} color={colors.calendarLine} />
        <Text style={styles.title}>No Notifications</Text>
        <Text style={styles.body}>
          We’ll let you know when there will be something to update you.
        </Text>
      </View>
    </WhiteScreen>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 45,
    paddingBottom: 60,
  },
  title: {
    marginTop: 40,
    fontFamily: fonts.formSemiBold,
    fontSize: 16,
    lineHeight: 20,
    color: colors.calendarBorder,
  },
  body: {
    marginTop: 12,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 16,
    lineHeight: 22,
    color: colors.calendarHeading,
  },
});
