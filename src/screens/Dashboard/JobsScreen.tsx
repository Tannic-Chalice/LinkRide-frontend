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
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {StandInIcon} from '../../components/StandInIcons';
import WhiteScreen from '../../components/WhiteScreen';
import {RootStackParamList} from '../../navigation/types';
import {
  declineRideRequest,
  getRideRequests,
  RideRequest,
} from '../../services/jobs';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Jobs'>;

type CardProps = {
  request: RideRequest;
  onContact: () => void;
  onDecline: () => void;
};

const TITLES = {
  PENDING: 'This student needs a ride',
  ACCEPTED: 'You accepted this student',
  CHECKED_IN: 'This student has checked in',
};

function RequestCard({request, onContact, onDecline}: CardProps) {
  const details = [
    ['Going to', request.destination],
    ['Departure', request.departure],
    ['Pickup', request.pickup],
    ['Trip Cost', request.tripCost === null ? '—' : `Rs ${request.tripCost}`],
  ];

  const declineLabel = request.status === 'PENDING' ? 'Decline' : 'Cancel';

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{TITLES[request.status]}</Text>
      <View style={styles.body}>
        <View style={styles.person}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{request.name.charAt(0)}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {request.name}
          </Text>
        </View>
        <View style={styles.details}>
          {details.map(([label, value]) => (
            <View key={label} style={styles.detail}>
              <Text style={styles.detailLabel}>{label}</Text>
              <Text style={styles.detailValue}>{value}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.actions}>
        {/* TODO: open the Details screen first once its design is available. */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Contact ${request.name}`}
          hitSlop={10}
          style={styles.contact}
          onPress={onContact}>
          <StandInIcon name="phone" size={16} />
          <Text style={styles.contactText}>Get in Contact</Text>
        </TouchableOpacity>
        {request.status !== 'CHECKED_IN' && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${declineLabel} ${request.name}`}
            hitSlop={10}
            onPress={onDecline}>
            <Text style={styles.declineText}>{declineLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function JobsScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const [requests, setRequests] = useState<RideRequest[] | null>(null);

  const [error, setError] = useState('');

  // Load again on return, because accepting or finishing changes the list.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getRideRequests()
        .then(result => {
          if (active) {
            setRequests(result);
            setError('');
          }
        })
        .catch(e => active && setError(e.message));
      return () => {
        active = false;
      };
    }, []),
  );

  const decline = async (request: RideRequest) => {
    try {
      await declineRideRequest(request);
      setRequests(
        current => current?.filter(item => item.id !== request.id) ?? null,
      );
    } catch (e: any) {
      Alert.alert('Could not update the request', e.message);
    }
  };

  const handleDecline = (request: RideRequest) => {
    if (request.status === 'PENDING') {
      decline(request);
      return;
    }
    Alert.alert('Cancel this rider?', `${request.name} will lose their seat.`, [
      {text: 'Keep', style: 'cancel'},
      {
        text: 'Cancel rider',
        style: 'destructive',
        onPress: () => decline(request),
      },
    ]);
  };

  return (
    <WhiteScreen title="Jobs" onBack={navigation.goBack}>
      {error !== '' && <Text style={styles.empty}>{error}</Text>}
      {requests && error === '' && (
        <FlatList
          data={requests}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <RequestCard
              request={item}
              onContact={() =>
                navigation.navigate('StartTrip', {request: item})
              }
              onDecline={() => handleDecline(item)}
            />
          )}
          contentContainerStyle={[
            styles.list,
            {paddingBottom: insets.bottom + 20},
          ]}
          ListEmptyComponent={
            <Text style={styles.empty}>No ride requests right now</Text>
          }
        />
      )}
    </WhiteScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 20,
    paddingTop: 18,
    paddingHorizontal: 8,
  },
  card: {
    padding: 18,
    borderRadius: 30,
    backgroundColor: colors.white,
    elevation: 4,
  },
  cardTitle: {
    fontFamily: fonts.form,
    fontSize: 13,
    lineHeight: 18,
    color: colors.black,
  },
  body: {
    flexDirection: 'row',
    marginTop: 12,
  },
  person: {
    width: 76,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  initial: {
    fontFamily: fonts.formSemiBold,
    fontSize: 26,
    color: colors.primary,
  },
  name: {
    marginTop: 4,
    fontFamily: fonts.formSemiBold,
    fontSize: 18,
    lineHeight: 22,
    color: colors.black,
  },
  details: {
    flex: 1,
    gap: 6,
    marginLeft: 14,
  },
  detail: {
    flexDirection: 'row',
  },
  detailLabel: {
    width: 78,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 16,
    color: colors.black,
  },
  detailValue: {
    flex: 1,
    fontFamily: fonts.form,
    fontSize: 12,
    lineHeight: 16,
    color: colors.black,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 14,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  contactText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.primary,
  },
  declineText: {
    fontFamily: fonts.formMedium,
    fontSize: 14,
    color: colors.required,
  },
  empty: {
    marginTop: 60,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
