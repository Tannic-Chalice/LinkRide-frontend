import React from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import Avatar from '../../components/Avatar';
import BackHeader from '../../components/BackHeader';
import GradientScreen from '../../components/GradientScreen';
import {StandInIcon} from '../../components/StandInIcons';
import useLoaded from '../../hooks/useLoaded';
import {showComingSoon} from '../../navigation/openTab';
import {RootStackParamList} from '../../navigation/types';
import {Call, getCalls} from '../../services/chats';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RecentCalls'>;

const TYPES: Record<Call['type'], {label: string; color: string}> = {
  incoming: {label: 'Incoming', color: colors.moneyIn},
  outgoing: {label: 'Outgoing', color: colors.moneyIn},
  missed: {label: 'Missed', color: colors.moneyOut},
};

export default function RecentCallsScreen({navigation}: Props) {
  const calls = useLoaded(getCalls);

  return (
    <GradientScreen>
      <BackHeader title="Recent Calls" onBack={navigation.goBack} />
      <FlatList
        data={calls ?? []}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({item: {name, time, type}}) => (
          <View style={styles.row}>
            <Avatar name={name} size={48} />
            <View style={styles.body}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.time}>
                <Text style={{color: TYPES[type].color}}>
                  {TYPES[type].label}
                </Text>
                {'  '}
                {time}
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Call ${name}`}
              hitSlop={12}
              onPress={() => showComingSoon('Voice call')}>
              <StandInIcon name="phone" size={20} />
            </TouchableOpacity>
          </View>
        )}
      />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 36,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 76,
    paddingLeft: 16,
    paddingRight: 28,
  },
  body: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  time: {
    marginTop: 4,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
});
